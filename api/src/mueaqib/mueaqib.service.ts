import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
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

  async createService(data: { name: string; description?: string; icon?: string }) {
    return this.prisma.mueaqibService.create({
      data,
    });
  }

  async createRequest(userId: string, data: { serviceId: string; description: string; attachments?: string[] }) {
    const { serviceId, description, attachments } = data;
    
    // Validate service
    const service = await this.prisma.mueaqibService.findUnique({ where: { id: serviceId } });
    if (!service) throw new NotFoundException('Service not found');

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
      // Assuming attachments are URLs. Realistically, we'd handle file uplods separately and pass URLs here.
      // But user said "attach images/PDFs".
      // Assuming we get URLs from frontend (e.g. from existing upload endpoint).
      await this.prisma.mueaqibAttachment.createMany({
        data: attachments.map((url) => ({
          requestId: request.id,
          url,
          type: url.endsWith('.pdf') ? 'PDF' : 'IMAGE', // Simple check
        })),
      });
    }

    return this.getRequest(request.id);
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
    return this.prisma.mueaqibRequest.findMany({
      where: { userId },
      include: {
        service: true,
        moaqeb: { select: { id: true, name: true } }, // Don't show phone until accepted? No, user needs to contact moaqeb?
        // Wait, prompt says: "Contact info hidden until accepted".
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
        user: { select: { id: true, name: true } }, // Hide phone
        attachments: true, // Maybe needed for estimation
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  
  async findMoaqebTasks(moaqebId: string) {
      return this.prisma.mueaqibRequest.findMany({
          where: { moaqebId },
          include: {
              service: true,
              user: { select: { id: true, name: true, phone: true } }, // Phone visible now
              logs: true,
          },
          orderBy: { createdAt: 'desc' }
      });
  }

  async acceptTask(requestId: string, moaqebId: string) {
    const request = await this.prisma.mueaqibRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('Request not found');
    if (request.moaqebId) throw new BadRequestException('Request already assigned');

    const updated = await this.prisma.mueaqibRequest.update({
      where: { id: requestId },
      data: {
        moaqebId,
        status: MueaqibRequestStatus.ACCEPTED,
        logs: {
            create: {
                status: MueaqibRequestStatus.ACCEPTED,
                note: 'Task accepted by Moaqeb',
            }
        }
      },
      include: {
          user: { select: { id: true, name: true, phone: true } },
      }
    });
    
    return updated;
  }

  async updateStatus(requestId: string, moaqebId: string, status: MueaqibRequestStatus, note?: string) {
    // Verify moaqeb owns the task
    const request = await this.prisma.mueaqibRequest.findFirst({
        where: { id: requestId, moaqebId },
    });
    if (!request) throw new NotFoundException('Request not found or access denied');

    return this.prisma.mueaqibRequest.update({
        where: { id: requestId },
        data: {
            status,
            logs: {
                create: {
                    status,
                    note,
                }
            }
        }
    });
  }
}
