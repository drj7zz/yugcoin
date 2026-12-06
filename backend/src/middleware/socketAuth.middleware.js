const jwt = require('jsonwebtoken');

function createSocketAuth(secret) {
  return (socket, next) => {
    const token = socket.handshake?.auth?.token;
    if (typeof token !== 'string') {
      return next(new Error('Unauthorized'));
    }

    try {
      const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
      if (!decoded.id || typeof decoded.walletAddress !== 'string' || !decoded.walletAddress) {
        return next(new Error('Unauthorized'));
      }

      socket.data.userId = String(decoded.id);
      socket.data.walletAddress = decoded.walletAddress;
      return next();
    } catch (error) {
      return next(new Error('Unauthorized'));
    }
  };
}

module.exports = { createSocketAuth };
