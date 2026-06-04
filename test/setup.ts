import { ConfigService } from '@nestjs/config';

process.env.JWT_SECRET = 'test-jwt-secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.BCRYPT_ROUNDS = '10';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test_db';

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed-password'),
  compare: jest.fn().mockResolvedValue(true),
}));
