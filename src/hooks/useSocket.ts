import { useEffect, useRef, useState } from 'react';
import { useAuth } from './useUnifiedAuth';
import { io, Socket } from 'socket.io-client';

interface UseSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  onlineUsers: string[];
  typingUsers: Record<string, string>;
  emitTyping: (userId: string, isTyping: boolean) => void;
}

export const useSocket = (): UseSocketReturn => {
  const { token } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
  const typingTimeouts = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    if (!token) return;

    // Capture current timeouts ref at effect start
    const currentTimeoutsRef = typingTimeouts.current;

    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    // Set up event listeners first
    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleOnlineUsers = (users: string[]) => setOnlineUsers(users);
    
    const handleUserTyping = ({ userId, isTyping, username }: { userId: string; isTyping: boolean; username: string }) => {
      setTypingUsers(prev => {
        const newTyping = { ...prev };
        if (isTyping) {
          newTyping[userId] = username;
          
          // Clear existing timeout for this user
          if (typingTimeouts.current[userId]) {
            clearTimeout(typingTimeouts.current[userId]);
          }
          
          // Set new timeout to remove typing indicator after 3 seconds
          typingTimeouts.current[userId] = setTimeout(() => {
            setTypingUsers(prev => {
              const updated = { ...prev };
              delete updated[userId];
              return updated;
            });
            delete typingTimeouts.current[userId];
          }, 3000);
        } else {
          delete newTyping[userId];
          if (typingTimeouts.current[userId]) {
            clearTimeout(typingTimeouts.current[userId]);
            delete typingTimeouts.current[userId];
          }
        }
        return newTyping;
      });
    };

    // Attach event listeners
    newSocket.on('connect', handleConnect);
    newSocket.on('disconnect', handleDisconnect);
    newSocket.on('online_users', handleOnlineUsers);
    newSocket.on('user_typing', handleUserTyping);
    newSocket.on('new_message', () => {
      // This event is consumed by active chat listeners in UI screens.
    });

    // Defer socket state update to avoid synchronous setState
    const timeoutId = setTimeout(() => setSocket(newSocket), 0);

    return () => {
      // Clear the deferred setState timeout
      clearTimeout(timeoutId);
      
      // Remove event listeners first
      newSocket.off('connect', handleConnect);
      newSocket.off('disconnect', handleDisconnect);
      newSocket.off('online_users', handleOnlineUsers);
      newSocket.off('user_typing', handleUserTyping);
      newSocket.off('new_message');
      
      // Close socket
      newSocket.close();
      
      // Clear all typing timeouts using captured ref value
      Object.values(currentTimeoutsRef).forEach(timeout => clearTimeout(timeout));
    };
  }, [token]);

  const emitTyping = (userId: string, isTyping: boolean) => {
    if (socket && isConnected) {
      socket.emit('typing', { userId, isTyping });
    }
  };

  return {
    socket,
    isConnected,
    onlineUsers,
    typingUsers,
    emitTyping
  };
};
