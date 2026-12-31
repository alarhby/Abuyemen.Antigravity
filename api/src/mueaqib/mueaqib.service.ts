import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MueaqibRequestStatus } from '@prisma/client';

@Injectable()
export class MueaqibService {
  constructor(private prisma: PrismaService) {}

  async findAllServices() {
    return this.prisma.mueaqibService.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async findAllServicesAdmin() {
    return this.prisma.mueaqibService.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        _count: { select: { requests: true } },
      },
    });
  }

  async createService(data: {
    name: string;
    description?: string;
    icon?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) {
    let sortOrder = data.sortOrder;
    if (sortOrder === undefined || sortOrder === null) {
      const agg = await this.prisma.mueaqibService.aggregate({
        _max: { sortOrder: true },
      });
      sortOrder = (agg._max.sortOrder ?? -1) + 1;
    }
    return this.prisma.mueaqibService.create({
      data: {
        name: data.name.trim(),
        description: data.description?.trim() || null,
        icon: data.icon?.trim() || 'document-text-outline',
        isActive: data.isActive ?? true,
        sortOrder,
      },
    });
  }

  async updateService(
    id: string,
    data: {
      name?: string;
      description?: string;
      icon?: string;
      isActive?: boolean;
      sortOrder?: number;
    },
  ) {
    const existing = await this.prisma.mueaqibService.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('الخدمة غير موجودة');

    const safeData: any = {};
    if (data.name !== undefined) safeData.name = data.name.trim();
    if (data.description !== undefined) safeData.description = data.description.trim();
    if (data.icon !== undefined) safeData.icon = data.icon.trim() || 'document-text-outline';
    if (typeof data.isActive === 'boolean') safeData.isActive = data.isActive;
    if (typeof data.sortOrder === 'number') safeData.sortOrder = data.sortOrder;

    return this.prisma.mueaqibService.update({
      where: { id },
      data: safeData,
    });
  }

  async deleteService(id: string) {
    const existing = await this.prisma.mueaqibService.findUnique({
      where: { id },
      include: { _count: { select: { requests: true } } },
    });
    if (!existing) throw new NotFoundException('الخدمة غير موجودة');

    if (existing._count.requests > 0) {
      // Soft-disable if linked to existing requests so historical requests aren't broken
      await this.prisma.mueaqibService.update({
        where: { id },
        data: { isActive: false },
      });
      return { deleted: false, deactivated: true, message: 'تم إخفاء الخدمة لارتباطها بطلبات سابقة' };
    }

    await this.prisma.moaqebService.deleteMany({ where: { serviceId: id } });
    await this.prisma.mueaqibService.delete({ where: { id } });
    return { deleted: true, deactivated: false };
  }

  async reorderServices(orderedIds: string[]) {
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      throw new BadRequestException('orderedIds array is required');
    }
    await this.prisma.$transaction(
      orderedIds.map((id, index) =>
        this.prisma.mueaqibService.update({
          where: { id },
          data: { sortOrder: index },
        }),
      ),
    );
    return this.findAllServicesAdmin();
  }

  async createRequest(
    userId: string | undefined,
    data: {
      serviceId: string;
      description: string;
      attachments?: string[];
      contactName?: string;
      contactPhone?: string;
      contactCity?: string;
    },
  ) {
    const { serviceId, description, attachments, contactName, contactPhone, contactCity } = data;

    // Resolve registered user if userId provided; otherwise allow guest request with contactName & contactPhone
    let resolvedUserId: string | null = null;
    let finalContactName = contactName?.trim() || null;
    let finalContactPhone = contactPhone?.trim() || null;

    if (userId) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        resolvedUserId = user.id;
        if (!finalContactName) finalContactName = user.name;
        if (!finalContactPhone) finalContactPhone = user.phone || null;
      }
    }

    if (!resolvedUserId && (!finalContactName || !finalContactPhone)) {
      throw new BadRequestException('يرجى إدخال الاسم ورقم الجوال للتواصل');
    }

    // Validate service
    const service = await this.prisma.mueaqibService.findUnique({
      where: { id: serviceId },
    });
    if (!service) throw new NotFoundException('الخدمة غير موجودة');

    try {
      const request = await this.prisma.mueaqibRequest.create({
        data: {
          userId: resolvedUserId,
          contactName: finalContactName,
          contactPhone: finalContactPhone,
          contactCity: contactCity?.trim() || null,
          serviceId,
          description,
          logs: {
            create: {
              status: MueaqibRequestStatus.PENDING,
              note: resolvedUserId ? 'تم إنشاء الطلب' : 'تم إنشاء طلب جديد (زائر)',
            },
          },
        },
      });

      if (attachments && attachments.length > 0) {
        await this.prisma.mueaqibAttachment.createMany({
          data: attachments.map((url) => ({
            requestId: request.id,
            url,
            type: url.toLowerCase().endsWith('.pdf') ? 'PDF' : 'IMAGE',
          })),
        });
      }

      return this.getRequest(request.id);
    } catch (error) {
      console.error('💥 Error creating Mueaqib request:', error);
      throw error;
    }
  }

  async getRequest(id: string) {
    return this.prisma.mueaqibRequest.findUnique({
      where: { id },
      include: {
        service: true,
        user: { select: { id: true, name: true, phone: true } },
        moaqeb: { select: { id: true, name: true, phone: true } },
        attachments: true,
        logs: { orderBy: { createdAt: 'desc' } },
      },
    });
  }

  async findUserRequests(userId: string) {
    // Fallback for local testing if user not found
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      const anyUser = await this.prisma.user.findFirst();
      if (anyUser) {
        userId = anyUser.id;
      }
    }

    return this.prisma.mueaqibRequest.findMany({
      where: { userId },
      include: {
        service: true,
        moaqeb: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAvailableTasks(userId?: string) {
    let serviceFilter: any = {};

    if (userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { moaqebServices: true },
      });
      if (user) {
        const isAdmin =
          user.role?.toLowerCase() === 'admin' || user.role?.toLowerCase() === 'super_admin';
        if (!user.isMoaqeb && !isAdmin) {
          return [];
        }
        if (user.isMoaqeb && user.moaqebServices.length > 0) {
          serviceFilter = {
            serviceId: { in: user.moaqebServices.map((ms) => ms.serviceId) },
          };
        }
      }
    }

    return this.prisma.mueaqibRequest.findMany({
      where: {
        status: MueaqibRequestStatus.PENDING,
        moaqebId: null,
        ...serviceFilter,
      },
      include: {
        service: true,
        user: { select: { id: true, name: true, phone: true } },
        attachments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMoaqebTasks(moaqebId: string) {
    return this.prisma.mueaqibRequest.findMany({
      where: { moaqebId },
      include: {
        service: true,
        user: { select: { id: true, name: true, phone: true } },
        logs: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async acceptTask(requestId: string, moaqebId: string) {
    const moaqeb = await this.prisma.user.findUnique({
      where: { id: moaqebId },
      include: { moaqebServices: true },
    });
    if (!moaqeb) throw new NotFoundException('المستخدم غير موجود');

    const isAdmin =
      moaqeb.role?.toLowerCase() === 'admin' || moaqeb.role?.toLowerCase() === 'super_admin';
    if (!moaqeb.isMoaqeb && !isAdmin) {
      throw new BadRequestException('حسابك غير معيّن كمعقّب معتمد');
    }

    const request = await this.prisma.mueaqibRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('الطلب غير موجود');
    if (request.moaqebId)
      throw new BadRequestException('تم استلام هذا الطلب مسبقاً من معقّب آخر');

    if (
      moaqeb.isMoaqeb &&
      moaqeb.moaqebServices.length > 0 &&
      !moaqeb.moaqebServices.some((ms) => ms.serviceId === request.serviceId)
    ) {
      throw new BadRequestException('هذه الخدمة غير ضمن صلاحياتك كمعقّب');
    }

    try {
      const updated = await this.prisma.mueaqibRequest.update({
        where: { id: requestId },
        data: {
          moaqebId,
          status: MueaqibRequestStatus.ACCEPTED,
          logs: {
            create: {
              status: MueaqibRequestStatus.ACCEPTED,
              note: `تم قبول الطلب بواسطة المعقّب ${moaqeb.name}`,
            },
          },
        },
        include: {
          service: true,
          user: { select: { id: true, name: true, phone: true } },
          moaqeb: { select: { id: true, name: true, phone: true } },
        },
      });
      return updated;
    } catch (error) {
      console.error('AcceptTask Error:', error);
      throw error;
    }
  }

  async updateStatus(
    requestId: string,
    moaqebId: string,
    status: MueaqibRequestStatus,
    note?: string,
  ) {
    const request = await this.prisma.mueaqibRequest.findFirst({
      where: { id: requestId, moaqebId },
    });
    if (!request)
      throw new NotFoundException('Request not found or access denied');

    return this.prisma.mueaqibRequest.update({
      where: { id: requestId },
      data: {
        status,
        logs: {
          create: {
            status,
            note,
          },
        },
      },
    });
  }

  async findAllRequestsAdmin() {
    return this.prisma.mueaqibRequest.findMany({
      include: {
        service: true,
        user: { select: { id: true, name: true, phone: true } },
        moaqeb: { select: { id: true, name: true, phone: true } },
        attachments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async assignRequestAdmin(requestId: string, moaqebId: string) {
    const request = await this.prisma.mueaqibRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Request not found');

    const moaqeb = await this.prisma.user.findUnique({
      where: { id: moaqebId },
    });
    if (!moaqeb) throw new NotFoundException('Moaqeb user not found');

    return this.prisma.mueaqibRequest.update({
      where: { id: requestId },
      data: {
        moaqebId,
        status: MueaqibRequestStatus.ACCEPTED,
        logs: {
          create: {
            status: MueaqibRequestStatus.ACCEPTED,
            note: `تم إسناد الطلب للمعقّب ${moaqeb.name} بواسطة الإدارة`,
          },
        },
      },
      include: {
        moaqeb: { select: { id: true, name: true } },
      },
    });
  }

  // --- ADMIN MOAQEB MANAGEMENT ---

  async findAllMoaqebsAdmin() {
    return this.prisma.user.findMany({
      where: { isMoaqeb: true },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        isMoaqeb: true,
        createdAt: true,
        moaqebServices: {
          include: {
            service: {
              select: { id: true, name: true, icon: true, isActive: true },
            },
          },
        },
        _count: {
          select: { moaqebTasks: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAssignableUsersAdmin() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        isMoaqeb: true,
        role: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async upsertMoaqebAdmin(userId: string, serviceIds: string[]) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('المستخدم غير موجود');

    const uniqueServiceIds = Array.from(new Set((serviceIds || []).filter(Boolean)));

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { isMoaqeb: true },
      });
      await tx.moaqebService.deleteMany({ where: { userId } });
      if (uniqueServiceIds.length > 0) {
        await tx.moaqebService.createMany({
          data: uniqueServiceIds.map((serviceId) => ({ userId, serviceId })),
          skipDuplicates: true,
        });
      }
    });

    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        isMoaqeb: true,
        moaqebServices: {
          include: {
            service: { select: { id: true, name: true, icon: true } },
          },
        },
        _count: { select: { moaqebTasks: true } },
      },
    });
  }

  async removeMoaqebAdmin(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('المستخدم غير موجود');

    await this.prisma.$transaction(async (tx) => {
      await tx.moaqebService.deleteMany({ where: { userId } });
      await tx.user.update({
        where: { id: userId },
        data: { isMoaqeb: false },
      });
    });

    return { removed: true, userId };
  }

  async getMoaqebStatus(userId?: string) {
    if (!userId) {
      return { isMoaqeb: false, services: [] };
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        isMoaqeb: true,
        moaqebServices: {
          include: {
            service: { select: { id: true, name: true, icon: true } },
          },
        },
      },
    });
    if (!user || !user.isMoaqeb) {
      return { isMoaqeb: false, services: [] };
    }
    return {
      isMoaqeb: true,
      services: user.moaqebServices.map((ms) => ms.service),
    };
  }
}
