import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  UserRepository,
  RefreshTokenRepository,
  BlacklistedTokenRepository,
} from './repositories';
import { SessionService } from './services';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs');
const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: UserRepository;
  let refreshTokenRepository: RefreshTokenRepository;
  let blacklistedTokenRepository: BlacklistedTokenRepository;
  let jwtService: JwtService;
  let configService: ConfigService;

  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    password: 'hashedPassword',
    isActive: true,
    isEmailVerified: false,
    emailVerificationToken: null,
    passwordResetToken: null,
    passwordResetExpires: null,
    lastLoginAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    googleId: null,
    githubId: null,
    facebookId: null,
  };

  const mockRefreshToken = {
    id: '123e4567-e89b-12d3-a456-426614174001',
    token: 'refresh-token',
    userId: mockUser.id,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    isRevoked: false,
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserRepository,
          useValue: {
            findByEmail: jest.fn(),
            findActiveById: jest.fn(),
            create: jest.fn(),
            updateLastLogin: jest.fn(),
            update: jest.fn(),
          },
        },
        {
          provide: RefreshTokenRepository,
          useValue: {
            findByToken: jest.fn(),
            create: jest.fn(),
            revokeByToken: jest.fn(),
            revokeAllByUserId: jest.fn(),
          },
        },
        {
          provide: BlacklistedTokenRepository,
          useValue: {
            create: jest.fn(),
            isBlacklisted: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
            decode: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
        {
          provide: SessionService,
          useValue: {
            createSession: jest.fn(),
            updateSessionActivity: jest.fn(),
            deactivateSession: jest.fn(),
            getUserSessions: jest.fn(),
            getSessionStats: jest.fn(),
            deactivateAllUserSessions: jest.fn(),
            enforceSessionLimit: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get(UserRepository);
    refreshTokenRepository = module.get(RefreshTokenRepository);
    blacklistedTokenRepository = module.get(BlacklistedTokenRepository);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user when valid userId', async () => {
      (userRepository.findActiveById as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.validateUser(mockUser.id);

      expect(result).toEqual(mockUser);
      expect(userRepository.findActiveById).toHaveBeenCalledWith(mockUser.id);
    });

    it('should return null when user not found', async () => {
      (userRepository.findActiveById as jest.Mock).mockResolvedValue(null);

      const result = await service.validateUser('invalid-id');

      expect(result).toBeNull();
    });

    it('should return null when userId is empty', async () => {
      const result = await service.validateUser('');

      expect(result).toBeNull();
    });
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const registerDto = {
        email: 'new@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
        roleId: 'test-role-id',
        appId: 'test-app-id',
      };

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (userRepository.create as jest.Mock).mockResolvedValue({
        ...mockUser,
        ...registerDto,
      });
      (configService.get as jest.Mock).mockReturnValue('12');
      mockedBcrypt.hash.mockResolvedValue('hashedPassword' as never);
      (jwtService.sign as jest.Mock).mockReturnValue('access-token');
      (refreshTokenRepository.create as jest.Mock).mockResolvedValue(
        mockRefreshToken,
      );

      const result = await service.register(registerDto);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(userRepository.findByEmail).toHaveBeenCalledWith(
        registerDto.email,
      );
      expect(userRepository.create).toHaveBeenCalled();
    });

    it('should throw ConflictException when email already exists', async () => {
      const registerDto = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Existing',
        lastName: 'User',
        roleId: 'test-role-id',
        appId: 'test-app-id',
      };

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('validateCredentials', () => {
    it('should validate credentials successfully', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      const result = await service.validateCredentials(email, password);

      expect(result).toEqual(mockUser);
      expect(userRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(mockedBcrypt.compare).toHaveBeenCalledWith(
        password,
        mockUser.password,
      );
    });

    it('should return null for invalid credentials', async () => {
      const email = 'test@example.com';
      const password = 'wrongpassword';

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      mockedBcrypt.compare.mockResolvedValue(false as never);

      const result = await service.validateCredentials(email, password);

      expect(result).toBeNull();
    });

    it('should return null for inactive user', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      const inactiveUser = { ...mockUser, isActive: false };

      (userRepository.findByEmail as jest.Mock).mockResolvedValue(inactiveUser);

      const result = await service.validateCredentials(email, password);

      expect(result).toBeNull();
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      (refreshTokenRepository.findByToken as jest.Mock).mockResolvedValue(
        mockRefreshToken,
      );
      (userRepository.findActiveById as jest.Mock).mockResolvedValue(mockUser);
      (jwtService.sign as jest.Mock).mockReturnValue('new-access-token');
      (refreshTokenRepository.create as jest.Mock).mockResolvedValue({
        ...mockRefreshToken,
        token: 'new-refresh-token',
      });
      (refreshTokenRepository.revokeByToken as jest.Mock).mockResolvedValue(
        undefined,
      );

      const result = await service.refreshToken('refresh-token');

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(refreshTokenRepository.revokeByToken).toHaveBeenCalledWith(
        'refresh-token',
      );
    });

    it('should throw UnauthorizedException for invalid refresh token', async () => {
      (refreshTokenRepository.findByToken as jest.Mock).mockResolvedValue(null);

      await expect(service.refreshToken('invalid-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      (refreshTokenRepository.findByToken as jest.Mock).mockResolvedValue(
        mockRefreshToken,
      );
      (refreshTokenRepository.revokeByToken as jest.Mock).mockResolvedValue(
        undefined,
      );
      (jwtService.decode as jest.Mock).mockReturnValue({ jti: 'token-jti' });
      (blacklistedTokenRepository.create as jest.Mock).mockResolvedValue({
        id: 'blacklist-id',
        jti: 'token-jti',
        expiresAt: new Date(),
        createdAt: new Date(),
      });

      const result = await service.logout('refresh-token');

      expect(result).toEqual({ message: 'Logout realizado com sucesso' });
      expect(refreshTokenRepository.revokeByToken).toHaveBeenCalledWith(
        'refresh-token',
      );
      expect(blacklistedTokenRepository.create).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for invalid refresh token', async () => {
      (refreshTokenRepository.findByToken as jest.Mock).mockResolvedValue(null);

      await expect(service.logout('invalid-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
