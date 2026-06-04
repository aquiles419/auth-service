import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';

describe('AuthController', () => {
  let controller: AuthController;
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
    organizationId: null,
    personId: null,
    registerId: null,
  };

  const mockAuthResponse = {
    user: {
      id: mockUser.id,
      email: mockUser.email,
      firstName: mockUser.firstName,
      lastName: mockUser.lastName,
      isActive: true as const,
      isEmailVerified: mockUser.isEmailVerified,
      createdAt: mockUser.createdAt,
    },
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            updateLastLogin: jest.fn(),
            generateTokensForUser: jest.fn(),
            refreshToken: jest.fn(),
            logout: jest.fn(),
            revokeAllTokens: jest.fn(),
            validateUser: jest.fn(),
            isTokenBlacklisted: jest.fn(),
            findById: jest.fn(),
            createSession: jest.fn(),
            updateSessionActivity: jest.fn(),
            deactivateSession: jest.fn(),
            getUserSessions: jest.fn(),
            getSessionStats: jest.fn(),
            deactivateAllUserSessions: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
            decode: jest.fn(),
            verify: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const registerDto: RegisterDto = {
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'Test',
        lastName: 'User',
        roleId: 'test-role-id',
        appId: 'test-app-id',
      };

      const mockSession = {
        sessionToken: 'mock-session-token',
        expiresAt: new Date(),
      };

      (authService.register as jest.Mock).mockResolvedValue(mockAuthResponse);
      (authService.createSession as jest.Mock).mockResolvedValue(mockSession);

      const mockReq = {
        headers: { 'user-agent': 'test-agent' },
        ip: '127.0.0.1',
        connection: { remoteAddress: '127.0.0.1' },
      };

      const result = await controller.register(registerDto, mockReq as any);

      expect(authService.register).toHaveBeenCalledWith(registerDto);
      expect(authService.createSession).toHaveBeenCalled();
      expect(result).toHaveProperty('session');
    });
  });

  describe('login', () => {
    it('should login a user with LocalAuthGuard', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        isActive: true,
        isEmailVerified: false,
        roleId: 'test-role-id',
        appId: 'test-app-id',
      };

      const mockTokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      const mockSession = {
        sessionToken: 'mock-session-token',
        expiresAt: new Date(),
      };

      authService.findById = jest.fn().mockResolvedValue(mockUser);
      authService.updateLastLogin = jest.fn().mockResolvedValue(undefined);
      authService.generateTokensForUser = jest
        .fn()
        .mockResolvedValue(mockTokens);
      authService.createSession = jest.fn().mockResolvedValue(mockSession);

      const mockReq = {
        headers: { 'user-agent': 'test-agent' },
        ip: '127.0.0.1',
        connection: { remoteAddress: '127.0.0.1' },
      };

      const result = await controller.login(mockUser as any, mockReq as any);

      expect(authService.findById).toHaveBeenCalledWith(mockUser.id);
      expect(authService.updateLastLogin).toHaveBeenCalledWith(mockUser.id);
      expect(authService.generateTokensForUser).toHaveBeenCalledWith(
        mockUser.id,
        mockUser,
      );
      expect(authService.createSession).toHaveBeenCalled();
      expect(result).toHaveProperty('session');
    });
  });

  describe('refreshToken', () => {
    it('should refresh token', async () => {
      const refreshTokenDto = {
        refreshToken: 'valid-refresh-token',
        sessionToken: 'valid-session-token',
      };
      const mockTokenResponse = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      };

      authService.refreshToken = jest.fn().mockResolvedValue(mockTokenResponse);
      authService.updateSessionActivity = jest
        .fn()
        .mockResolvedValue(undefined);

      const result = await controller.refreshToken(refreshTokenDto);

      expect(authService.updateSessionActivity).toHaveBeenCalledWith(
        'valid-session-token',
      );
      expect(authService.refreshToken).toHaveBeenCalledWith(
        'valid-refresh-token',
      );
      expect(result).toEqual(mockTokenResponse);
    });

    it('should call authService.refreshToken with correct parameters', async () => {
      const refreshTokenDto = {
        refreshToken: 'valid-refresh-token',
        sessionToken: 'session-token',
      };
      const mockTokenResponse = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      };

      authService.refreshToken = jest.fn().mockResolvedValue(mockTokenResponse);
      authService.updateSessionActivity = jest
        .fn()
        .mockResolvedValue(undefined);

      const result = await controller.refreshToken(refreshTokenDto);

      expect(authService.updateSessionActivity).toHaveBeenCalledWith(
        refreshTokenDto.sessionToken,
      );
      expect(authService.refreshToken).toHaveBeenCalledWith(
        'valid-refresh-token',
      );
      expect(result).toEqual(mockTokenResponse);
    });
  });

  describe('logout', () => {
    it('should logout user', async () => {
      const logoutDto = {
        refreshToken: 'valid-refresh-token',
        sessionToken: 'valid-session-token',
      };
      const mockLogoutResponse = { message: 'Logout realizado com sucesso' };

      authService.logout = jest.fn().mockResolvedValue(mockLogoutResponse);
      authService.deactivateSession = jest.fn().mockResolvedValue(undefined);

      const result = await controller.logout(logoutDto);

      expect(authService.deactivateSession).toHaveBeenCalledWith(
        'valid-session-token',
      );
      expect(authService.logout).toHaveBeenCalledWith('valid-refresh-token');
      expect(result).toEqual(mockLogoutResponse);
    });
  });

  describe('getProfile', () => {
    it('should return user profile', () => {
      const result = controller.getProfile(mockUser);

      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        isActive: mockUser.isActive,
        isEmailVerified: mockUser.isEmailVerified,
        lastLoginAt: mockUser.lastLoginAt,
        createdAt: mockUser.createdAt,
      });
    });
  });

  describe('revokeAllTokens', () => {
    it('should revoke all user tokens', async () => {
      const mockRevokeResponse = { message: 'Todos os tokens foram revogados' };

      authService.revokeAllTokens.mockResolvedValue(mockRevokeResponse);

      const result = await controller.revokeAllTokens(mockUser);

      expect(authService.revokeAllTokens).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual(mockRevokeResponse);
    });
  });
});
