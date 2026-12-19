import jwt from 'jsonwebtoken';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'easybook_dev_secret_change_in_production';
}

export function signToken(user) {
  return jwt.sign(
    {
      id: user._id ? user._id.toString() : user.id,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
