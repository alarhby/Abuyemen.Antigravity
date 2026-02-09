import { Controller, Get, Post, Body, Param, Patch, Headers, UnauthorizedException } from '@nestjs/common';
import { MueaqibService } from './mueaqib.service';
import { CreateMueaqibRequestDto } from './dto/create-request.dto';
import { MueaqibRequestStatus } from '@prisma/client';

@Controller('mueaqib')
export class MueaqibController {
  constructor(private readonly mueaqibService: MueaqibService) {}

  @Get('services')
  findAllServices() {
    return this.mueaqibService.findAllServices();
  }

  @Post('services')
  createService(@Body() body: { name: string; description?: string; icon?: string }) {
      // Should be admin only, but for now public
      return this.mueaqibService.createService(body);
  }

  @Post('requests')
  createRequest(
    @Body() dto: CreateMueaqibRequestDto,
    @Headers('x-user-id') userId: string,
  ) {
    if (!userId) throw new UnauthorizedException('User ID required');
    return this.mueaqibService.createRequest(userId, dto);
  }

  @Get('requests')
  findUserRequests(@Headers('x-user-id') userId: string) {
    if (!userId) throw new UnauthorizedException('User ID required');
    return this.mueaqibService.findUserRequests(userId);
  }

  @Get('requests/:id')
  getRequest(@Param('id') id: string) {
    return this.mueaqibService.getRequest(id);
  }

  @Get('marketplace')
  findAvailableTasks() {
      // Should verify isMoaqeb, but let's just return all for now
      return this.mueaqibService.findAvailableTasks();
  }
  
  @Get('tasks')
  findMoaqebTasks(@Headers('x-user-id') userId: string) {
      if (!userId) throw new UnauthorizedException('User ID required');
      return this.mueaqibService.findMoaqebTasks(userId);
  }

  @Patch('requests/:id/accept')
  acceptTask(
      @Param('id') id: string,
      @Headers('x-user-id') userId: string
  ) {
      if (!userId) throw new UnauthorizedException('User ID required');
      return this.mueaqibService.acceptTask(id, userId);
  }

  @Patch('requests/:id/status')
  updateStatus(
      @Param('id') id: string,
      @Headers('x-user-id') userId: string,
      @Body() body: { status: MueaqibRequestStatus; note?: string }
  ) {
      if (!userId) throw new UnauthorizedException('User ID required');
      return this.mueaqibService.updateStatus(id, userId, body.status, body.note);
  }
}
