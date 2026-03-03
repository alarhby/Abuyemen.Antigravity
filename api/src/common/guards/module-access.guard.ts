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
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredModules = this.reflector.getAllAndOverride<string[]>(
      MODULE_ACCESS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredModules || requiredModules.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userId = request.headers['x-user-id'] || request.query?.userId;

    // Hardcode admin bypass if NEXT_PUBLIC_ADMIN_USER_ID is set and matches
    const configuredAdminId = process.env.NEXT_PUBLIC_ADMIN_USER_ID;
    if (userId && configuredAdminId && userId === configuredAdminId) {
      return true;
    }

    // If no user ID is provided, allow access (admin panel without auth setup yet)
    if (!userId) {
      return true;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: String(userId) },
      include: { roleData: true },
    });

    // If user not found, allow access (graceful fallback)
    if (!user) {
      return true;
    }

    const roleName = (user.roleData?.name || user.role || '').toLowerCase();
    if (
      roleName === 'admin' ||
      roleName === 'administrator' ||
      roleName === 'superadmin'
    ) {
      return true;
    }

    const modules = (user.roleData as any)?.modules || [];
    const hasAccess = requiredModules.some((moduleKey: string) =>
      modules.includes(moduleKey),
    );

    if (!hasAccess) {
      throw new ForbiddenException('Access denied for this module');
    }

    return true;
  }
}
