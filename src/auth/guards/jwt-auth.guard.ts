import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ExecutionContext } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private authService: AuthService) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const result = await super.canActivate(context);

    if (!result) {
      return false;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    if (!user.jti) {
      throw new UnauthorizedException('Token inválido - formato não suportado');
    }

    const isBlacklisted = await this.authService.isTokenBlacklisted(user.jti);
    if (isBlacklisted) {
      throw new UnauthorizedException('Token foi revogado');
    }

    const hasValidRefreshToken = await this.authService.hasValidRefreshToken(
      user.sub,
    );
    if (!hasValidRefreshToken) {
      throw new UnauthorizedException('Sessão expirada - faça login novamente');
    }

    const validUser = await this.authService.validateUser(user.sub);
    if (!validUser) {
      throw new UnauthorizedException('Usuário inativo ou não encontrado');
    }

    request.user = validUser;

    return true;
  }
}
