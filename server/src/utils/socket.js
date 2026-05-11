let ioInstance;

export function setSocketServer(io) {
  ioInstance = io;
}

export function getSocketServer() {
  return ioInstance;
}

export function getUserRoom(userId) {
  return `user:${userId}`;
}

export function emitToUser(userId, eventName, payload) {
  ioInstance?.to(getUserRoom(userId)).emit(eventName, payload);
}
