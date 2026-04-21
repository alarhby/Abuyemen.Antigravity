import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LmsService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== PUBLIC/STUDENT ENDPOINTS ====================

  async getCourses(filters: any) {
    const { category, institute, price, date, all } = filters;
    const where: any = {};
    
    if (institute) where.instituteId = institute;
    if (price === 'free') where.price = 0;
    if (date) where.startDate = { gte: new Date(date) };

    // Admin can pass ?all=true to see all statuses including Draft
    if (!all) {
      where.status = { in: ['Draft', 'Open', 'Closing_Soon', 'Started'] };
    }

    return this.prisma.lmsCourse.findMany({
      where,
      include: {
        institute: true,
        teacher: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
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

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException(`User with ID ${userId} not found. Please log in.`);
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
        isVerified: data.isVerified ?? true,
      },
    });
  }

  async updateInstitute(id: string, data: any) {
    return this.prisma.lmsInstitute.update({
      where: { id },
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
    const updated = await this.prisma.lmsRegistration.update({
      where: { id: registrationId },
      data: { paymentStatus: status },
      include: { course: true }
    });

    // Send Notification to student
    let message = `Your payment status for course "${updated.course.title}" is now ${status}.`;
    if (status === 'Paid') {
      message = `Great news! Your payment for "${updated.course.title}" was approved. You can now access the course room.`;
    } else if (status === 'Rejected') {
      message = `Your payment for "${updated.course.title}" was rejected. Please contact the institute or upload a valid receipt.`;
    }

    await this.prisma.notification.create({
      data: {
        userId: updated.userId,
        title: 'Course Payment Update',
        message,
        type: status === 'Paid' ? 'SUCCESS' : status === 'Rejected' ? 'ERROR' : 'LMS_UPDATE',
        link: `/lms/course-room/${updated.courseId}`
      }
    });

    return updated;
  }

  async addCourseMaterial(courseId: string, data: any) {
    const material = await this.prisma.lmsCourseMaterial.create({
      data: {
        courseId,
        title: data.title,
        fileUrl: data.fileUrl,
        fileType: data.fileType,
      },
    });

    const course = await this.prisma.lmsCourse.findUnique({
      where: { id: courseId },
      include: { registrations: { where: { paymentStatus: 'Paid' } } }
    });

    if (course && course.registrations.length > 0) {
      const notifications = course.registrations.map(reg => ({
        userId: reg.userId,
        title: 'New Course Material',
        message: `A new ${data.fileType} (${data.title}) was uploaded to "${course.title}".`,
        type: 'LMS_UPDATE',
        link: `/lms/course-room/${courseId}`
      }));
      await this.prisma.notification.createMany({ data: notifications });
    }

    return material;
  }

  async updateMeetingLink(courseId: string, meetingLink: string) {
    const updated = await this.prisma.lmsCourse.update({
      where: { id: courseId },
      data: { meetingLink },
      include: { registrations: { where: { paymentStatus: 'Paid' } } }
    });

    if (updated.registrations.length > 0) {
      const notifications = updated.registrations.map(reg => ({
        userId: reg.userId,
        title: 'Live Meeting Link Updated',
        message: `The meeting link for "${updated.title}" has been updated or posted.`,
        type: 'LMS_UPDATE',
        link: `/lms/course-room/${courseId}`
      }));
      await this.prisma.notification.createMany({ data: notifications });
    }

    return updated;
  }

  async updateCourse(id: string, data: any) {
    return this.prisma.lmsCourse.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        requirements: data.requirements,
        price: data.price,
        currency: data.currency,
        maxSeats: data.maxSeats,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        meetingLink: data.meetingLink,
        status: data.status,
        teacherId: data.teacherId === 'null_value' ? null : data.teacherId,
        instituteId: data.instituteId,
      },
    });
  }

  async getLmsStats() {
    const totalRevenue = await this.prisma.lmsRegistration.aggregate({
      where: { paymentStatus: 'Paid' },
      _sum: {
        id: false, // Dummy, we want to sum the price from the course
      }
    });

    // Aggregating revenue is tricky because price is in Course.
    // Let's do it via findMany for now or a join.
    const paidRegistrations = await this.prisma.lmsRegistration.findMany({
      where: { paymentStatus: 'Paid' },
      include: { course: true }
    });

    const revenue = paidRegistrations.reduce((acc, reg) => acc + (reg.course.price || 0), 0);
    const activeCourses = await this.prisma.lmsCourse.count();
    const totalInstitutes = await this.prisma.lmsInstitute.count();

    return {
      totalRevenue: revenue,
      activeCourses,
      totalInstitutes
    };
  }

  // ==================== INTERACTION ENDPOINTS ====================

  async getChatHistory(courseId: string, userId: string) {
    // Verify user is paid for this course
    const reg = await this.prisma.lmsRegistration.findFirst({
      where: { courseId, userId, paymentStatus: 'Paid' },
    });

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const isAdmin = user?.role === 'ADMIN';

    const course = await this.prisma.lmsCourse.findUnique({ where: { id: courseId }});
    const isTeacher = course?.teacherId === userId;

    if (!reg && !isTeacher && !isAdmin) {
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
