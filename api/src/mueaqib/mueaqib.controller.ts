import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Patch,
  Headers,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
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

  @Get('admin/services')
  findAllServicesAdmin() {
    return this.mueaqibService.findAllServicesAdmin();
  }

  @Post('services')
  createService(
    @Body()
    body: {
      name: string;
      description?: string;
      icon?: string;
      isActive?: boolean;
      sortOrder?: number;
    },
  ) {
    return this.mueaqibService.createService(body);
  }

  @Put('services/reorder')
  reorderServices(@Body() body: { orderedIds: string[] }) {
    return this.mueaqibService.reorderServices(body.orderedIds);
  }

  @Put('services/:id')
  updateService(
    @Param('id') id: string,
    @Body()
    body: {
      name?: string;
      description?: string;
      icon?: string;
      isActive?: boolean;
      sortOrder?: number;
    },
  ) {
    return this.mueaqibService.updateService(id, body);
  }

  @Delete('services/:id')
  deleteService(@Param('id') id: string) {
    return this.mueaqibService.deleteService(id);
  }

  @Post('requests')
  async createRequest(
    @Body() dto: CreateMueaqibRequestDto,
    @Headers('x-user-id') userId?: string,
  ) {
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
  findAvailableTasks(@Headers('x-user-id') userId?: string) {
    return this.mueaqibService.findAvailableTasks(userId);
  }

  @Get('moaqeb/tasks')
  findMoaqebTasks(@Headers('x-user-id') userId: string) {
    if (!userId) throw new UnauthorizedException('User ID required');
    return this.mueaqibService.findMoaqebTasks(userId);
  }

  @Patch('requests/:id/accept')
  acceptTask(@Param('id') id: string, @Headers('x-user-id') userId: string) {
    if (!userId) throw new UnauthorizedException('User ID required');
    return this.mueaqibService.acceptTask(id, userId);
  }

  @Patch('requests/:id/status')
  updateStatus(
    @Param('id') id: string,
    @Headers('x-user-id') userId: string,
    @Body() body: { status: MueaqibRequestStatus; note?: string },
  ) {
    if (!userId) throw new UnauthorizedException('User ID required');
    return this.mueaqibService.updateStatus(id, userId, body.status, body.note);
  }

  @Get('admin/requests')
  findAllRequestsAdmin() {
    return this.mueaqibService.findAllRequestsAdmin();
  }

  @Patch('admin/requests/:id/assign')
  assignRequestAdmin(
    @Param('id') id: string,
    @Body() body: { moaqebId: string },
  ) {
    if (!body.moaqebId) throw new BadRequestException('Moaqeb ID required');
    return this.mueaqibService.assignRequestAdmin(id, body.moaqebId);
  }

  @Get('admin/moaqebs')
  findAllMoaqebsAdmin() {
    return this.mueaqibService.findAllMoaqebsAdmin();
  }

  @Get('admin/users')
  findAssignableUsersAdmin() {
    return this.mueaqibService.findAssignableUsersAdmin();
  }

  @Post('admin/moaqebs')
  addMoaqebAdmin(@Body() body: { userId: string; serviceIds: string[] }) {
    if (!body.userId) throw new BadRequestException('User ID required');
    return this.mueaqibService.upsertMoaqebAdmin(body.userId, body.serviceIds || []);
  }

  @Put('admin/moaqebs/:userId')
  updateMoaqebAdmin(
    @Param('userId') userId: string,
    @Body() body: { serviceIds: string[] },
  ) {
    return this.mueaqibService.upsertMoaqebAdmin(userId, body.serviceIds || []);
  }

  @Delete('admin/moaqebs/:userId')
  removeMoaqebAdmin(@Param('userId') userId: string) {
    return this.mueaqibService.removeMoaqebAdmin(userId);
  }

  @Get('me/status')
  getMoaqebStatus(@Headers('x-user-id') userId?: string) {
    return this.mueaqibService.getMoaqebStatus(userId);
  }
}
