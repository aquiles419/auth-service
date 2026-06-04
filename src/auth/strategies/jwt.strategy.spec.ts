import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy';
import { AuthService } from '../auth.service';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let authService: jest.Mocked<AuthService>;

  const mockUser = {
    id: 'test-user-id',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    isActive: true,
    isEmailVerified: false,
    lastLoginAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    password: 'hashed-password',
    emailVerificationToken: null,
    passwordResetToken: null,
    passwordResetExpires: null,
    googleId: null,
    githubId: null,
    facebookId: null,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('test-secret'),
          },
        },
        {
          provide: AuthService,
          useValue: {
            validateUser: jest.fn(),
          },
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    authService = module.get(AuthService);
  });

  describe('validate', () => {
    it('should return payload with sub and jti', async () => {
      const payload = { sub: 'test-user-id', jti: 'test-jti' };

      const result = await strategy.validate(payload);

      expect(result).toEqual({
        sub: 'test-user-id',
        jti: 'test-jti',
      });
    });

    it('should return payload even without jti', async () => {
      const payload = { sub: 'test-user-id' };

      const result = await strategy.validate(payload);

      expect(result).toEqual({
        sub: 'test-user-id',
        jti: undefined,
      });
    });
  });
});
