import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import logger from '../utils/logger.js';
import { verifyAccessToken } from '../utils/jwt.js';

class SocketService {
    private io: Server | null = null;

    public init(server: HttpServer) {
        this.io = new Server(server, {
            cors: {
                origin: process.env.FRONTEND_URL || '*',
                methods: ['GET', 'POST'],
                credentials: true
            },
        });

        // Use middleware for Socket.io authentication
        this.io.use((socket: Socket, next) => {
            const token = socket.handshake.auth.token || socket.handshake.query.token;

            if (!token) {
                return next(new Error('Authentication error: No token provided'));
            }

            try {
                const decoded = verifyAccessToken(token as string);
                (socket as any).user = decoded;
                next();
            } catch (err) {
                next(new Error('Authentication error: Invalid token'));
            }
        });

        this.io.on('connection', (socket: Socket) => {
            const user = (socket as any).user;
            if (!user) return;

            const userId = user.id;
            const role = user.role;

            socket.join(`user_${userId}`);

            if (role === 'SUPER_ADMIN') {
                socket.join('admins');
            }

            logger.info(`Socket: User ${userId} (${role}) connected`);

            socket.on('typing', (data: { receiverId: number, contextId?: string }) => {
                this.io?.to(`user_${data.receiverId}`).emit('user_typing', {
                    senderId: userId,
                    contextId: data.contextId
                });
            });

            socket.on('disconnect', () => {
                logger.info(`Socket: User ${userId} disconnected`);
            });
        });
    }

    /**
     * Sends a real-time notification to a specific user.
     */
    public sendNotification(userId: number, payload: {
        type: string;
        title: string;
        message: string;
        data?: any;
    }) {
        if (this.io) {
            this.io.to(`user_${userId}`).emit('notification', payload);
            logger.info(`Socket: Notification sent to user_${userId}`);
        }
    }

    /**
     * Broadcasts a message to all connected users with a specific role.
     */
    public broadcastToRole(role: string, event: string, payload: any) {
        if (this.io) {
            // This assumes we have rooms for roles (like 'admins')
            const room = role === 'SUPER_ADMIN' ? 'admins' : null;
            if (room) {
                this.io.to(room).emit(event, payload);
            }
        }
    }

    /**
     * Sends a real-time chat message.
     */
    public sendChatMessage(receiverId: number, message: any) {
        if (this.io) {
            this.io.to(`user_${receiverId}`).emit('new_message', message);
        }
    }

    public getIO() {
        return this.io;
    }
}

export default new SocketService();
