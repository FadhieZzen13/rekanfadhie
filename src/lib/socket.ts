import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export const initializeSocket = (token: string): Socket => {
  if (socket) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ['websocket'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Chat event helpers
export const joinRoom = (conversationId: string) => {
  socket?.emit('join_room', { conversationId });
};

export const leaveRoom = (conversationId: string) => {
  socket?.emit('leave_room', { conversationId });
};

export const sendMessage = (conversationId: string, content: string) => {
  socket?.emit('send_message', { conversationId, content });
};

export const sendTyping = (conversationId: string) => {
  socket?.emit('typing', { conversationId });
};

export const markMessageRead = (messageId: string) => {
  socket?.emit('mark_read', { messageId });
};

// Event listeners
export const onNewMessage = (callback: (message: any) => void) => {
  socket?.on('new_message', callback);
};

export const onUserTyping = (callback: (data: any) => void) => {
  socket?.on('user_typing', callback);
};

export const onMessageRead = (callback: (data: any) => void) => {
  socket?.on('message_read', callback);
};

export const offNewMessage = () => {
  socket?.off('new_message');
};

export const offUserTyping = () => {
  socket?.off('user_typing');
};

export const offMessageRead = () => {
  socket?.off('message_read');
};
