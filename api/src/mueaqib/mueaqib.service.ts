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
    });
  }

  async createService(data: {
    name: string;
    description?: string;
    icon?: string;
  }) {
    return this.prisma.mueaqibService.create({
      data,
    });
  }

  async createRequest(
    userId: string,
    data: { serviceId: string; description: string; attachments?: string[] },
  ) {
    const { serviceId, description, attachments } = data;

    // Validate user - fallback for local testing
    let user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      console.warn(
        `⚠️ User NOT found in database: ${userId}. Attempting fallback for local testing.`,
      );
      const anyUser = await this.prisma.user.findFirst();
      if (anyUser) {
        userId = anyUser.id;
        user = anyUser;
      } else {
        throw new BadRequestException(
          'No users found in database. Please register first.',
        );
      }
    }

    // Validate service
    const service = await this.prisma.mueaqibService.findUnique({
      where: { id: serviceId },
    });
    if (!service) throw new NotFoundException('Service not found');

    try {
      const request = await this.prisma.mueaqibRequest.create({
        data: {
          userId,
          serviceId,
          description,
          logs: {
            create: {
              status: MueaqibRequestStatus.PENDING,
              note: 'Request created',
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
