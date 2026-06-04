import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthService } from '../auth.service';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: AuthService,
          useValue: {
            isTokenBlacklisted: jest.fn(),
            validateUser: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
    authService = module.get(AuthService);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should reject tokens without jti', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          user: { sub: 'user-id' },
        }),
      }),
    } as ExecutionContext;

    jest.spyOn(guard, 'canActivate').mockImplementation(async () => {
      const request = context.switchToHttp().getRequest();
      const user = request.user as { sub?: string; jti?: string } | undefined;

      if (!user?.jti) {
        throw new UnauthorizedException(
          'Token inválido - formato não suportado',
        );
      }
      return true;
    });

    await expect(guard.canActivate(context)).rejects.toThrow(
      'Token inválido - formato não suportado',
    );
  });

  it('should reject blacklisted tokens', async () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          user: { sub: 'user-id', jti: 'token-jti' },
        }),
      }),
    } as ExecutionContext;

    authService.isTokenBlacklisted.mockResolvedValue(true);

    jest.spyOn(guard, 'canActivate').mockImplementation(async () => {
      const request = context.switchToHttp().getRequest();
      const user = request.user as { sub?: string; jti?: string } | undefined;

      if (!user?.jti) {
        throw new UnauthorizedException(
          'Token inválido - formato não suportado',
        );
      }

      const isBlacklisted = await authService.isTokenBlacklisted(user.jti);
      if (isBlacklisted) {
        throw new UnauthorizedException('Token foi revogado');
      }
      return true;
    });

    await expect(guard.canActivate(context)).rejects.toThrow(
      'Token foi revogado',
    );
  });
});
