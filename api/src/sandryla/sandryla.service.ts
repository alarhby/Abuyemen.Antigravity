import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  SandrylaProduct,
  SandrylaOrder,
  SandrylaSettings,
  SandrylaOrderStatus,
  SandrylaPaymentMethod,
  SandrylaCategory,
} from '@prisma/client';
import {
  CreateSandrylaProductDto,
  UpdateSandrylaProductDto,
  CreateSandrylaOrderDto,
  UpdateSandrylaOrderStatusDto,
  UpdateSandrylaSettingsDto,
  CreateSandrylaCategoryDto,
  UpdateSandrylaCategoryDto,
} from './dto/sandryla.dto';

@Injectable()
export class SandrylaService {
  constructor(private prisma: PrismaService) {}

  // --- PRODUCT MANAGEMENT (ADMIN & USER) ---

  async getAllProducts(includeInactive = false): Promise<SandrylaProduct[]> {
    return this.prisma.sandrylaProduct.findMany({
      where: includeInactive
        ? {}
        : {
            isActive: true,
            quantity: { gt: 0 },
          },
      include: { images: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAdminProductsPaginated(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    marketType?: string;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 25));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.marketType && params.marketType !== 'all') {
      where.marketType = params.marketType;
    }
    if (params.category && params.category !== 'all') {
      where.category = params.category;
    }
    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.sandrylaProduct.findMany({
        where,
        include: {
          images: {
            orderBy: { order: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.sandrylaProduct.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getProductById(id: string): Promise<SandrylaProduct> {
    const product = await this.prisma.sandrylaProduct.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async createProduct(dto: CreateSandrylaProductDto): Promise<SandrylaProduct> {
    const { images, ...data } = dto;
    return this.prisma.sandrylaProduct.create({
      data: {
        ...data,
        images: {
          create: images.map((url, index) => ({ url, order: index })),
        },
      },
      include: { images: true },
    });
  }

  async updateProduct(
    id: string,
    dto: UpdateSandrylaProductDto,
  ): Promise<SandrylaProduct> {
    const { images, ...data } = dto;

    // If images are provided, replace them
    if (images) {
      await this.prisma.sandrylaImage.deleteMany({ where: { productId: id } });
      return this.prisma.sandrylaProduct.update({
        where: { id },
        data: {
          ...data,
          images: {
            create: images.map((url, index) => ({ url, order: index })),
          },
        },
        include: { images: true },
      });
    }

    return this.prisma.sandrylaProduct.update({
      where: { id },
      data,
      include: { images: true },
    });
  }

  async deleteProduct(id: string): Promise<void> {
    await this.prisma.sandrylaProduct.delete({ where: { id } });
  }

  // --- CATEGORY MANAGEMENT ---

  async getAllCategories(): Promise<SandrylaCategory[]> {
    return this.prisma.sandrylaCategory.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async createCategory(
    dto: CreateSandrylaCategoryDto,
  ): Promise<SandrylaCategory> {
    return this.prisma.sandrylaCategory.create({
      data: dto,
    });
  }

  async updateCategory(
    id: string,
    dto: UpdateSandrylaCategoryDto,
  ): Promise<SandrylaCategory> {
    const category = await this.prisma.sandrylaCategory.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException('Category not found');
    return this.prisma.sandrylaCategory.update({
      where: { id },
      data: dto,
    });
  }

  async deleteCategory(id: string): Promise<void> {
    await this.prisma.sandrylaCategory.delete({ where: { id } });
  }

  // --- ORDER MANAGEMENT ---

  async createOrder(
    userId: string,
    dto: CreateSandrylaOrderDto,
  ): Promise<SandrylaOrder> {
    console.log('Creating order for userId:', userId);

    // 0. Ensure User exists (Sync if missing)
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      console.log(`User ${userId} not found in DB. Creating shadow user...`);
      try {
        // Create user if missing - using data from the order
        await this.prisma.user.create({
          data: {
            id: userId,
            email: `${dto.customerPhone.replace(/[\+\s\-\(\)]/g, '')}@abuyemen.app`,
            phone: dto.customerPhone,
            name: dto.customerName,
            password: 'oauth-user', // Placeholder
            role: 'USER',
          },
        });
      } catch (e) {
        console.error('Failed to create shadow user:', e);
        // If it fails (e.g. unique constraint), we'll still hit the P2003 later
        // unless we handle it, but at least we log why.
      }
    }

    // 1. Verify inventory
    let totalPrice = 0;
    let totalShipping = 0;
    const itemsToCreate: any[] = [];

    for (const item of dto.items) {
      const product = await this.prisma.sandrylaProduct.findUnique({
        where: { id: item.productId },
      });

      if (!product)
        throw new BadRequestException(`Product ${item.productId} not found`);
      if (product.quantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product: ${product.name}`,
        );
      }

      totalPrice += product.price * item.quantity;
      totalShipping += product.shippingFeeKsa * item.quantity;

      itemsToCreate.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
        shippingFee: product.shippingFeeKsa,
      });
    }

    // Fetch settings to get maxShippingFee
    const settings = await this.getSettings();
    const maxShipping = settings.maxShippingFee;

    if (totalShipping > maxShipping) {
      totalShipping = maxShipping;
    }

    // 2. Create Order
    const order = await this.prisma.sandrylaOrder.create({
      data: {
        userId,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        country: dto.country,
        city: dto.city,
        district: dto.district,
        street: dto.street,
        houseNumber: dto.houseNumber,
        paymentMethod: dto.paymentMethod as SandrylaPaymentMethod,
        totalPrice,
        totalShipping,
        finalPrice: totalPrice + totalShipping,
        status: SandrylaOrderStatus.PENDING,
        items: {
          create: itemsToCreate,
        },
      },
      include: {
        items: {
          include: {
            product: {
              include: { images: true },
            },
          },
        },
      },
    });

    // 3. Update Inventory
    for (const item of dto.items) {
      await this.prisma.sandrylaProduct.update({
        where: { id: item.productId },
        data: {
          quantity: { decrement: item.quantity },
        },
      });
    }

    return order;
  }

  async getMyOrders(userId: string): Promise<SandrylaOrder[]> {
    return this.prisma.sandrylaOrder.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: { images: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrderById(id: string): Promise<SandrylaOrder> {
    const order = await this.prisma.sandrylaOrder.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              include: { images: true },
            },
          },
        },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async getAllOrders(): Promise<SandrylaOrder[]> {
    return this.prisma.sandrylaOrder.findMany({
      include: {
        user: true,
        items: {
          include: {
            product: {
              include: { images: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateOrderStatus(
    id: string,
    dto: UpdateSandrylaOrderStatusDto,
  ): Promise<SandrylaOrder> {
    const order = await this.prisma.sandrylaOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    // If order is canceled, return items to inventory
    if (
      dto.status === SandrylaOrderStatus.CANCELED &&
      order.status !== SandrylaOrderStatus.CANCELED
    ) {
      const items = await this.prisma.sandrylaOrderItem.findMany({
        where: { orderId: id },
      });
      for (const item of items) {
        await this.prisma.sandrylaProduct.update({
          where: { id: item.productId },
          data: {
            quantity: { increment: item.quantity },
          },
        });
      }
    }

    return this.prisma.sandrylaOrder.update({
      where: { id },
      data: { status: dto.status as SandrylaOrderStatus },
      include: {
        items: {
          include: {
            product: {
              include: { images: true },
            },
          },
        },
      },
    });
  }

  async uploadPaymentProof(
    id: string,
    paymentProofUrl: string,
  ): Promise<SandrylaOrder> {
    const order = await this.prisma.sandrylaOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    return this.prisma.sandrylaOrder.update({
      where: { id },
      data: {
        paymentProofUrl,
        // We might want to keep it as PENDING until admin verifies it,
        // but for now let's just update the field.
      },
      include: {
        items: {
          include: {
            product: {
              include: { images: true },
            },
          },
        },
      },
    });
  }

  // --- SETTINGS ---

  async getSettings(): Promise<SandrylaSettings> {
    let settings = await this.prisma.sandrylaSettings.findUnique({
      where: { id: 'main' },
    });
    if (!settings) {
      // Create initial settings if not exists
      settings = await this.prisma.sandrylaSettings.create({
        data: {
          id: 'main',
          whatsappNumber: '966500000000', // Default
          bankName: '',
          iban: '',
          accountHolder: '',
          maxShippingFee: 30,
        },
      });
    }
    return settings;
  }

  async updateSettings(
    dto: UpdateSandrylaSettingsDto,
  ): Promise<SandrylaSettings> {
    return this.prisma.sandrylaSettings.update({
      where: { id: 'main' },
      data: dto,
    });
  }
}
