export class CreateSandrylaProductDto {
  name: string;
  description?: string;
  marketType: string; // "شي ان" or "سوق الملح"
  category: string;
  size: string;
  weight?: number; // Weight in Kg
  quantity: number;
  price: number;
  shippingFeeKsa: number;
  sheinLink?: string;
  images: string[]; // Array of image URLs
}

export class UpdateSandrylaProductDto {
  name?: string;
  description?: string;
  marketType?: string;
  category?: string;
  size?: string;
  weight?: number;
  quantity?: number;
  price?: number;
  shippingFeeKsa?: number;
  sheinLink?: string;
  images?: string[];
  isActive?: boolean;
}

export class CreateSandrylaOrderDto {
  customerName: string;
  customerPhone: string;
  country: string;
  city: string;
  district: string;
  street: string;
  houseNumber: string;
  paymentMethod: 'BANK_TRANSFER' | 'CASH_ON_DELIVERY';
  items: {
    productId: string;
    quantity: number;
  }[];
}

export class UpdateSandrylaOrderStatusDto {
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELED';
}

export class CreateSandrylaCategoryDto {
  name: string;
  nameAr?: string;
  description?: string;
}

export class UpdateSandrylaCategoryDto {
  name?: string;
  nameAr?: string;
  description?: string;
}

export class UpdateSandrylaSettingsDto {
  whatsappNumber: string;
  bankName?: string;
  iban?: string;
  accountHolder?: string;
  maxShippingFee?: number;
}

