import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Put, Logger } from '@nestjs/common';
import { SandrylaService } from './sandryla.service';
import { 
  CreateSandrylaProductDto, 
  UpdateSandrylaProductDto, 
  CreateSandrylaOrderDto, 
  UpdateSandrylaOrderStatusDto, 
  UpdateSandrylaSettingsDto,
  CreateSandrylaCategoryDto,
  UpdateSandrylaCategoryDto
} from './dto/sandryla.dto';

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

  @Get('admin/products')
  getAdminAllProducts() {
    return this.sandrylaService.getAllProducts(true);
  }

  @Post('admin/products')
  createProduct(@Body() dto: CreateSandrylaProductDto) {
    return this.sandrylaService.createProduct(dto);
  }

  @Put('admin/products/:id')
  updateProduct(@Param('id') id: string, @Body() dto: UpdateSandrylaProductDto) {
    return this.sandrylaService.updateProduct(id, dto);
  }

  @Delete('admin/products/:id')
  deleteProduct(@Param('id') id: string) {
    return this.sandrylaService.deleteProduct(id);
  }

  @Get('admin/orders')
  getAllOrders() {
    return this.sandrylaService.getAllOrders();
  }

  @Patch('admin/orders/:id/status')
  updateOrderStatus(@Param('id') id: string, @Body() dto: UpdateSandrylaOrderStatusDto) {
    return this.sandrylaService.updateOrderStatus(id, dto);
  }

  @Patch('admin/settings')
  updateSettings(@Body() dto: UpdateSandrylaSettingsDto) {
    return this.sandrylaService.updateSettings(dto);
  }

  // --- ADMIN CATEGORY ENDPOINTS ---

  @Post('admin/categories')
  createCategory(@Body() dto: CreateSandrylaCategoryDto) {
    return this.sandrylaService.createCategory(dto);
  }

  @Put('admin/categories/:id')
  updateCategory(@Param('id') id: string, @Body() dto: UpdateSandrylaCategoryDto) {
    return this.sandrylaService.updateCategory(id, dto);
  }

  @Delete('admin/categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.sandrylaService.deleteCategory(id);
  }
}
