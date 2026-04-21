import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { LmsService } from './lms.service';

@Controller('v1')
export class LmsController {
  constructor(private readonly lmsService: LmsService) {}

  // ==================== STUDENT ENDPOINTS ====================

  @Get('courses')
  async getCourses(@Query() filters: any) {
    return this.lmsService.getCourses(filters);
  }

  @Get('courses/:id')
  async getCourseById(@Param('id') id: string) {
    return this.lmsService.getCourseById(id);
  }

  @Post('registrations')
  async createRegistration(@Body() body: any) {
    // In a real app, user ID comes from auth context. Using a dummy or from body for now.
    const userId = body.userId || 'dummy-user-id';
    return this.lmsService.createRegistration(body.courseId, userId, body);
  }

  @Patch('registrations/:id/upload-receipt')
  async uploadReceipt(@Param('id') id: string, @Body('receiptUrl') receiptUrl: string) {
    return this.lmsService.uploadReceipt(id, receiptUrl);
  }

  @Get('my-courses')
  async getMyCourses(@Query('userId') userId: string) {
    // In a real app, userId comes from the auth token
    return this.lmsService.getMyCourses(userId);
  }

  // ==================== INSTITUTE/TEACHER ENDPOINTS ====================

  @Get('institutes')
  async getInstitutes() {
    return this.lmsService.getInstitutes();
  }

  @Post('institutes')
  async createInstitute(@Body() body: any) {
    return this.lmsService.createInstitute(body);
  }

  @Patch('institutes/:id')
  async updateInstitute(@Param('id') id: string, @Body() body: any) {
    return this.lmsService.updateInstitute(id, body);
  }

  @Post('courses')
  async createCourse(@Body() body: any) {
    return this.lmsService.createCourse(body);
  }

  @Get('lms/stats')
  async getLmsStats() {
    return this.lmsService.getLmsStats();
  }

  @Patch('courses/:id')
  async updateCourse(@Param('id') id: string, @Body() body: any) {
    return this.lmsService.updateCourse(id, body);
  }

  @Get('institutes/students')
  async getCourseStudents(@Query('courseId') courseId: string) {
    return this.lmsService.getCourseStudents(courseId);
  }

  @Patch('registrations/:id/status')
  async updateRegistrationStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.lmsService.updateRegistrationStatus(id, status);
  }

  @Post('courses/:id/materials')
  async addCourseMaterial(@Param('id') id: string, @Body() body: any) {
    return this.lmsService.addCourseMaterial(id, body);
  }

  @Patch('courses/:id/meeting-link')
  async updateMeetingLink(
    @Param('id') id: string,
    @Body('meetingLink') meetingLink: string,
  ) {
    return this.lmsService.updateMeetingLink(id, meetingLink);
  }

  // ==================== INTERACTION ENDPOINTS ====================

  @Get('chats/:courseId')
  async getChatHistory(
    @Param('courseId') courseId: string,
    @Query('userId') userId: string,
  ) {
    return this.lmsService.getChatHistory(courseId, userId);
  }

  @Post('chats/:courseId')
  async postMessage(
    @Param('courseId') courseId: string,
    @Body('userId') userId: string,
    @Body('message') message: string,
  ) {
    return this.lmsService.postMessage(courseId, userId, message);
  }

  @Post('reviews')
  async postReview(@Body() body: any) {
    const userId = body.userId || 'dummy-user-id';
    return this.lmsService.postReview(body.courseId, userId, body);
  }
}
