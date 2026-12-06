const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { createSocketAuth } = require('../src/middleware/socketAuth.middleware');

const secret = 'socket-auth-test-secret-with-enough-length';

function authenticate(token) {
  const socket = { handshake: { auth: { token } }, data: {} };
  let error;
  createSocketAuth(secret)(socket, (nextError) => { error = nextError; });
  return { socket, error };
}

test('socket authentication only trusts a signed wallet identity', () => {
  const token = jwt.sign({ id: 'user-1', walletAddress: 'YUG-123456' }, secret, { expiresIn: '1m' });
  const { socket, error } = authenticate(token);

  assert.equal(error, undefined);
  assert.equal(socket.data.userId, 'user-1');
  assert.equal(socket.data.walletAddress, 'YUG-123456');
});

test('socket authentication rejects missing, expired, and wallet-less tokens', () => {
  const missing = authenticate(undefined);
  const expired = authenticate(jwt.sign(
    { id: 'user-1', walletAddress: 'YUG-123456' },
    secret,
    { expiresIn: -1 }
  ));
  const walletless = authenticate(jwt.sign({ id: 'user-1' }, secret));

  assert.equal(missing.error.message, 'Unauthorized');
  assert.equal(expired.error.message, 'Unauthorized');
  assert.equal(walletless.error.message, 'Unauthorized');
});
