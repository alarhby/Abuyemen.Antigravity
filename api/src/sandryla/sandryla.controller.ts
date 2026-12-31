import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Put,
  Logger,
  UseGuards,
} from '@nestjs/common';
import { SandrylaService } from './sandryla.service';
import {
  CreateSandrylaProductDto,
  UpdateSandrylaProductDto,
  CreateSandrylaOrderDto,
  UpdateSandrylaOrderStatusDto,
  UpdateSandrylaSettingsDto,
  CreateSandrylaCategoryDto,
  UpdateSandrylaCategoryDto,
} from './dto/sandryla.dto';
import { ModuleAccess } from '../common/decorators/module-access.decorator';
import { ModuleAccessGuard } from '../common/guards/module-access.guard';

@Controller('sandryla')
export class SandrylaController {
  private readonly logger = new Logger(SandrylaController.name);

  constructor(private readonly sandrylaService: SandrylaService) {}

  // --- PUBLIC/USER PRODUCT ENDPOINTS ---

  @Get('products')
  getProducts() {
    return this.sandrylaService.getAllProducts(false);
  }

  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return this.sandrylaService.getProductById(id);
  }

  // --- USER ORDER ENDPOINTS ---

  @Post('orders')
  createOrder(@Body() body: { userId: string } & CreateSandrylaOrderDto) {
    const { userId, ...dto } = body;
    return this.sandrylaService.createOrder(userId, dto);
  }

  @Get('my-orders')
  getMyOrders(@Query('userId') userId: string) {
    return this.sandrylaService.getMyOrders(userId);
  }

  @Get('orders/:id')
  getOrder(@Param('id') id: string) {
    return this.sandrylaService.getOrderById(id);
  }

  @Patch('orders/:id/payment-proof')
  uploadPaymentProof(@Param('id') id: string, @Body() body: { url: string }) {
    return this.sandrylaService.uploadPaymentProof(id, body.url);
  }

  @Get('settings')
  getPublicSettings() {
    // Both user and admin need these settings (e.g. WhatsApp, Bank Info)
    return this.sandrylaService.getSettings();
  }

  // --- CATEGORY ENDPOINTS ---

  @Get('categories')
  async getCategories() {
    try {
      this.logger.debug('Fetching sandryla categories');
      const categories = await this.sandrylaService.getAllCategories();
      this.logger.debug(`Successfully fetched ${categories.length} categories`);
      return categories;
    } catch (error) {
      this.logger.error('Error fetching categories:', error);
      throw error;
    }
  }

  // --- ADMIN ENDPOINTS ---

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Get('admin/products')
  getAdminAllProducts(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('marketType') marketType?: string,
  ) {
    if (page || limit || search || category || marketType) {
      return this.sandrylaService.getAdminProductsPaginated({
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 25,
        search,
        category,
        marketType,
      });
    }
    return this.sandrylaService.getAllProducts(true);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Post('admin/products')
  createProduct(@Body() dto: CreateSandrylaProductDto) {
    return this.sandrylaService.createProduct(dto);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Put('admin/products/:id')
  updateProduct(
    @Param('id') id: string,
    @Body() dto: UpdateSandrylaProductDto,
  ) {
    return this.sandrylaService.updateProduct(id, dto);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Delete('admin/products/:id')
  deleteProduct(@Param('id') id: string) {
    return this.sandrylaService.deleteProduct(id);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Get('admin/orders')
  getAllOrders() {
    return this.sandrylaService.getAllOrders();
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Patch('admin/orders/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() dto: UpdateSandrylaOrderStatusDto,
  ) {
    return this.sandrylaService.updateOrderStatus(id, dto);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Patch('admin/settings')
  updateSettings(@Body() dto: UpdateSandrylaSettingsDto) {
    return this.sandrylaService.updateSettings(dto);
  }

  // --- ADMIN CATEGORY ENDPOINTS ---

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Post('admin/categories')
  createCategory(@Body() dto: CreateSandrylaCategoryDto) {
    return this.sandrylaService.createCategory(dto);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Put('admin/categories/:id')
  updateCategory(
    @Param('id') id: string,
    @Body() dto: UpdateSandrylaCategoryDto,
  ) {
    return this.sandrylaService.updateCategory(id, dto);
  }

  @UseGuards(ModuleAccessGuard)
  @ModuleAccess('SANDRYLA')
  @Delete('admin/categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.sandrylaService.deleteCategory(id);
  }
}
