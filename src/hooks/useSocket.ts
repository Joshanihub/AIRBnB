import { useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth';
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
  const typingTimeouts = useRef<Record<string, NodeJS.Timeout>>({});

  useEffect(() => {
    if (!token) return;

    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to chat server');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from chat server');
    });

    newSocket.on('online_users', (users: string[]) => {
      setOnlineUsers(users);
    });

    newSocket.on('user_typing', ({ userId, isTyping, username }: { userId: string; isTyping: boolean; username: string }) => {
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
    });

    newSocket.on('new_message', (message: any) => {
      // This will be handled by the chat component
      console.log('New message received:', message);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
      // Clear all typing timeouts
      Object.values(typingTimeouts.current).forEach(timeout => clearTimeout(timeout));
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
