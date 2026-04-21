import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LmsService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== PUBLIC/STUDENT ENDPOINTS ====================

  async getCourses(filters: any) {
    const { category, institute, price, date } = filters;
    const where: any = {};
    
    if (institute) where.instituteId = institute;
    // We don't have category field in course currently, maybe filtering by title?
    if (price === 'free') where.price = 0;
    if (date) where.startDate = { gte: new Date(date) };

    where.status = { in: ['Open', 'Closing_Soon', 'Started'] };

    return this.prisma.lmsCourse.findMany({
      where,
      include: {
        institute: true,
        teacher: { select: { id: true, name: true } },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  async getCourseById(id: string) {
    const course = await this.prisma.lmsCourse.findUnique({
      where: { id },
      include: {
        institute: true,
        teacher: { select: { id: true, name: true } },
        materials: true,
      },
    });

    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async createRegistration(courseId: string, userId: string, data: any) {
    const course = await this.prisma.lmsCourse.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException('Course not found');

    if (course.maxSeats && course.bookedSeats >= course.maxSeats) {
      throw new BadRequestException('Course is fully booked');
    }

    const reg = await this.prisma.lmsRegistration.create({
      data: {
        courseId,
        userId,
        beneficiaryName: data.beneficiaryName,
        beneficiaryPhone: data.beneficiaryPhone,
        paymentStatus: 'Pending',
      },
    });

    // Soft block seat
    await this.prisma.lmsCourse.update({
      where: { id: courseId },
      data: { bookedSeats: { increment: 1 } },
    });

    return reg;
  }

  async uploadReceipt(registrationId: string, receiptUrl: string) {
    return this.prisma.lmsRegistration.update({
      where: { id: registrationId },
      data: {
        paymentReceiptUrl: receiptUrl,
        paymentStatus: 'Under_Review',
      },
    });
  }

  async getMyCourses(userId: string) {
    return this.prisma.lmsRegistration.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            institute: true,
            teacher: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ==================== INSTITUTE/TEACHER ENDPOINTS ====================

  async getInstitutes() {
    return this.prisma.lmsInstitute.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async createInstitute(data: any) {
    return this.prisma.lmsInstitute.create({
      data: {
        name: data.name,
        logoUrl: data.logoUrl,
        description: data.description,
        address: data.address,
        location: data.location,
        registrationContact: data.registrationContact,
        complaintsContact: data.complaintsContact,
        collectionContact: data.collectionContact,
      },
    });
  }

  async createCourse(data: any) {
    return this.prisma.lmsCourse.create({
      data: {
        instituteId: data.instituteId,
        teacherId: data.teacherId,
        title: data.title,
        description: data.description,
        requirements: data.requirements,
        price: data.price,
        currency: data.currency || 'SAR',
        maxSeats: data.maxSeats,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        meetingLink: data.meetingLink,
      },
    });
  }

  async getCourseStudents(courseId: string) {
    return this.prisma.lmsRegistration.findMany({
      where: { courseId },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateRegistrationStatus(registrationId: string, status: string) {
    return this.prisma.lmsRegistration.update({
      where: { id: registrationId },
      data: { paymentStatus: status },
    });
  }

  async addCourseMaterial(courseId: string, data: any) {
    return this.prisma.lmsCourseMaterial.create({
      data: {
        courseId,
        title: data.title,
        fileUrl: data.fileUrl,
        fileType: data.fileType,
      },
    });
  }

  async updateMeetingLink(courseId: string, meetingLink: string) {
    return this.prisma.lmsCourse.update({
      where: { id: courseId },
      data: { meetingLink },
    });
  }

  // ==================== INTERACTION ENDPOINTS ====================

  async getChatHistory(courseId: string, userId: string) {
    // Verify user is paid for this course
    const reg = await this.prisma.lmsRegistration.findFirst({
      where: { courseId, userId, paymentStatus: 'Paid' },
    });

    const course = await this.prisma.lmsCourse.findUnique({ where: { id: courseId }});
    const isTeacher = course?.teacherId === userId;

    if (!reg && !isTeacher) {
      throw new BadRequestException('Unauthorized to view this chat');
    }

    return this.prisma.lmsChat.findMany({
      where: { courseId },
      include: {
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async postMessage(courseId: string, userId: string, message: string) {
    return this.prisma.lmsChat.create({
      data: {
        courseId,
        userId,
        message,
      },
    });
  }

  async postReview(courseId: string, userId: string, data: any) {
    return this.prisma.lmsReview.create({
      data: {
        courseId,
        userId,
        rating: data.rating,
        comment: data.comment,
      },
    });
  }
}
