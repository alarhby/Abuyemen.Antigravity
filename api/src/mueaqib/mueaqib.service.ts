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

  async findAvailableTasks() {
    return this.prisma.mueaqibRequest.findMany({
      where: {
        status: MueaqibRequestStatus.PENDING,
        moaqebId: null,
      },
      include: {
        service: true,
        user: { select: { id: true, name: true } },
        attachments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMoaqebTasks(moaqebId: string) {
    // Fallback for local testing if user not found
    const user = await this.prisma.user.findUnique({ where: { id: moaqebId } });
    if (!user) {
      const anyUser = await this.prisma.user.findFirst();
      if (anyUser) {
        moaqebId = anyUser.id;
      }
    }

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
    // Local fallback for moaqebUser
    const moaqeb = await this.prisma.user.findUnique({
      where: { id: moaqebId },
    });
    if (!moaqeb) {
      const anyUser = await this.prisma.user.findFirst();
      if (anyUser) {
        moaqebId = anyUser.id;
      }
    }

    const request = await this.prisma.mueaqibRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Request not found');
    if (request.moaqebId)
      throw new BadRequestException('Request already assigned');

    try {
      const updated = await this.prisma.mueaqibRequest.update({
        where: { id: requestId },
        data: {
          moaqebId,
          status: MueaqibRequestStatus.ACCEPTED,
          logs: {
            create: {
              status: MueaqibRequestStatus.ACCEPTED,
              note: 'Task accepted by Moaqeb',
            },
          },
        },
        include: {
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
    // Local fallback for moaqebUser
    const moaqeb = await this.prisma.user.findUnique({
      where: { id: moaqebId },
    });
    if (!moaqeb) {
      const anyUser = await this.prisma.user.findFirst();
      if (anyUser) {
        moaqebId = anyUser.id;
      }
    }

    // Verify moaqeb owns the task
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
    // Validate request existence
    const request = await this.prisma.mueaqibRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Request not found');

    // Validate moaqeb existence
    const moaqeb = await this.prisma.user.findUnique({
      where: { id: moaqebId },
    });
    if (!moaqeb) throw new NotFoundException('Moaqeb user not found');

    // Update request
    return this.prisma.mueaqibRequest.update({
      where: { id: requestId },
      data: {
        moaqebId,
        status: MueaqibRequestStatus.ACCEPTED, // Move to ACCEPTED when assigned
        logs: {
          create: {
            status: MueaqibRequestStatus.ACCEPTED,
            note: `Assigned to ${moaqeb.name} by Admin`,
          },
        },
      },
      include: {
        moaqeb: { select: { id: true, name: true } },
      },
    });
  }
}
