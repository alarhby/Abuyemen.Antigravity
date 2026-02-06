import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { MODULE_ACCESS_KEY } from '../decorators/module-access.decorator';

@Injectable()
export class ModuleAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredModules = this.reflector.getAllAndOverride<string[]>(
      MODULE_ACCESS_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredModules || requiredModules.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.headers['x-user-id'] || request.query?.userId;

    if (!userId) {
      throw new UnauthorizedException('User ID required');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: String(userId) },
      include: { roleData: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const roleName = (user.roleData?.name || user.role || '').toLowerCase();
    if (roleName === 'admin' || roleName === 'administrator') {
      return true;
    }

    const modules = user.roleData?.modules || [];
    const hasAccess = requiredModules.some((moduleKey) =>
      modules.includes(moduleKey)
    );

    if (!hasAccess) {
      throw new ForbiddenException('Access denied for this module');
    }

    return true;
  }
}
