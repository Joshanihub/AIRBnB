import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import logger from '../utils/logger.js';

class SocketService {
  private io: Server | null = null;

  public init(server: HttpServer) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL || '*',
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket: Socket) => {
      const userId = socket.handshake.query.userId;
      if (userId) {
        socket.join(`user_${userId}`);
        logger.info(`Socket: User ${userId} connected`);
      }

      socket.on('disconnect', () => {
        logger.info('Socket: Client disconnected');
      });
    });
  }

  public sendNotification(userId: number, payload: any) {
    if (this.io) {
      this.io.to(`user_${userId}`).emit('notification', payload);
    }
  }

  public broadcastToAdmins(payload: any) {
    if (this.io) {
      this.io.to('admins').emit('admin_notification', payload);
    }
  }

  public getIO() {
    return this.io;
  }
}

export default new SocketService();
