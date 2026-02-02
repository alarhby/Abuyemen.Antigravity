-- CreateEnum
CREATE TYPE "SouqOrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "SouqPaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "SouqPaymentMethod" AS ENUM ('COD', 'BANK_TRANSFER', 'ONLINE_PAYMENT');

-- CreateEnum
CREATE TYPE "SouqCouponType" AS ENUM ('PERCENTAGE', 'FIXED_AMOUNT', 'FREE_SHIPPING');

-- CreateTable
CREATE TABLE "SouqCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "color" TEXT NOT NULL DEFAULT '#10B981',
    "imageUrl" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "parentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqProduct" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "shortDescription" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "compareAtPrice" DOUBLE PRECISION,
    "costPrice" DOUBLE PRECISION,
    "currency" TEXT NOT NULL DEFAULT 'SAR',
    "sku" TEXT,
    "barcode" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "trackInventory" BOOLEAN NOT NULL DEFAULT true,
    "allowBackorders" BOOLEAN NOT NULL DEFAULT false,
    "categoryId" TEXT NOT NULL,
    "sellerId" TEXT,
    "tags" TEXT[],
    "weight" DOUBLE PRECISION,
    "dimensions" TEXT,
    "shippingClass" TEXT,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "salesCount" INTEGER NOT NULL DEFAULT 0,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqProductImage" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SouqProductImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqProductAttribute" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "values" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SouqProductAttribute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sku" TEXT,
    "price" DOUBLE PRECISION,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "options" TEXT NOT NULL,
    "imageUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqProductReview" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "comment" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqProductReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqCart" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "sessionId" TEXT,
    "subtotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "shipping" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "discount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tax" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "couponCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqCart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqCartItem" (
    "id" TEXT NOT NULL,
    "cartId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "variantId" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "price" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqCartItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqOrder" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "shippingName" TEXT NOT NULL,
    "shippingPhone" TEXT NOT NULL,
    "shippingCountry" TEXT NOT NULL,
    "shippingDistrict" TEXT,
    "shippingStreet" TEXT NOT NULL,
    "shippingHouse" TEXT,
    "shippingZip" TEXT,
    "billingSameAsShipping" BOOLEAN NOT NULL DEFAULT true,
    "billingName" TEXT,
    "billingPhone" TEXT,
    "billingCountry" TEXT,
    "billingCity" TEXT,
    "billingDistrict" TEXT,
    "billingStreet" TEXT,
    "billingHouse" TEXT,
    "subtotal" DOUBLE PRECISION NOT NULL,
    "shippingCost" DOUBLE PRECISION NOT NULL,
    "discount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tax" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total" DOUBLE PRECISION NOT NULL,
    "couponCode" TEXT,
    "couponDiscount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paymentMethod" "SouqPaymentMethod" NOT NULL,
    "paymentStatus" "SouqPaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paidAt" TIMESTAMP(3),
    "status" "SouqOrderStatus" NOT NULL DEFAULT 'PENDING',
    "shippingMethod" TEXT,
    "trackingNumber" TEXT,
    "shippedAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "customerNote" TEXT,
    "adminNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "variantId" TEXT,
    "variantName" TEXT,
    "productName" TEXT NOT NULL,
    "sku" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "quantity" INTEGER NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SouqOrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqCoupon" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "type" "SouqCouponType" NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "minOrderAmount" DOUBLE PRECISION,
    "maxDiscount" DOUBLE PRECISION,
    "usageLimit" INTEGER,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "perUserLimit" INTEGER NOT NULL DEFAULT 1,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "applicableTo" TEXT NOT NULL DEFAULT 'all',
    "categoryIds" TEXT[],
    "productIds" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqCoupon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SouqSettings" (
    "id" TEXT NOT NULL,
    "storeName" TEXT NOT NULL DEFAULT 'سوق أبو يمن',
    "storeDescription" TEXT,
    "storeLogo" TEXT,
    "contactPhone" TEXT,
    "contactEmail" TEXT,
    "contactWhatsApp" TEXT,
    "freeShippingThreshold" DOUBLE PRECISION,
    "standardShippingCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "expressShippingCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "taxRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "taxIncluded" BOOLEAN NOT NULL DEFAULT true,
    "currency" TEXT NOT NULL DEFAULT 'SAR',
    "currencySymbol" TEXT NOT NULL DEFAULT 'ر.س',
    "orderPrefix" TEXT NOT NULL DEFAULT 'SOUQ',
    "autoConfirmOrders" BOOLEAN NOT NULL DEFAULT false,
    "enableCOD" BOOLEAN NOT NULL DEFAULT true,
    "enableBankTransfer" BOOLEAN NOT NULL DEFAULT true,
    "enableOnlinePayment" BOOLEAN NOT NULL DEFAULT false,
    "bankName" TEXT,
    "bankAccountName" TEXT,
    "bankAccountNumber" TEXT,
    "bankIban" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SouqSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SouqProduct_sku_key" ON "SouqProduct"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "SouqProduct_barcode_key" ON "SouqProduct"("barcode");

-- CreateIndex
CREATE UNIQUE INDEX "SouqProductVariant_sku_key" ON "SouqProductVariant"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "SouqCart_userId_key" ON "SouqCart"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SouqCartItem_cartId_productId_variantId_key" ON "SouqCartItem"("cartId", "productId", "variantId");

-- CreateIndex
CREATE UNIQUE INDEX "SouqOrder_orderNumber_key" ON "SouqOrder"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "SouqCoupon_code_key" ON "SouqCoupon"("code");

-- CreateIndex
CREATE INDEX "SouqCategory_isActive_idx" ON "SouqCategory"("isActive");

-- CreateIndex
CREATE INDEX "SouqCategory_order_idx" ON "SouqCategory"("order");

-- CreateIndex
CREATE INDEX "SouqProduct_categoryId_idx" ON "SouqProduct"("categoryId");

-- CreateIndex
CREATE INDEX "SouqProduct_sellerId_idx" ON "SouqProduct"("sellerId");

-- CreateIndex
CREATE INDEX "SouqProduct_isActive_idx" ON "SouqProduct"("isActive");

-- CreateIndex
CREATE INDEX "SouqProduct_isFeatured_idx" ON "SouqProduct"("isFeatured");

-- CreateIndex
CREATE INDEX "SouqProduct_price_idx" ON "SouqProduct"("price");

-- CreateIndex
CREATE INDEX "SouqProductReview_productId_idx" ON "SouqProductReview"("productId");

-- CreateIndex
CREATE INDEX "SouqProductReview_userId_idx" ON "SouqProductReview"("userId");

-- CreateIndex
CREATE INDEX "SouqCart_userId_idx" ON "SouqCart"("userId");

-- CreateIndex
CREATE INDEX "SouqCart_sessionId_idx" ON "SouqCart"("sessionId");

-- CreateIndex
CREATE INDEX "SouqOrder_userId_idx" ON "SouqOrder"("userId");

-- CreateIndex
CREATE INDEX "SouqOrder_status_idx" ON "SouqOrder"("status");

-- CreateIndex
CREATE INDEX "SouqOrder_paymentStatus_idx" ON "SouqOrder"("paymentStatus");

-- CreateIndex
CREATE INDEX "SouqOrder_createdAt_idx" ON "SouqOrder"("createdAt");

-- CreateIndex
CREATE INDEX "SouqCoupon_code_idx" ON "SouqCoupon"("code");

-- CreateIndex
CREATE INDEX "SouqCoupon_isActive_idx" ON "SouqCoupon"("isActive");

-- AddForeignKey
ALTER TABLE "SouqCategory" ADD CONSTRAINT "SouqCategory_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "SouqCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqProduct" ADD CONSTRAINT "SouqProduct_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SouqCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqProduct" ADD CONSTRAINT "SouqProduct_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqProductImage" ADD CONSTRAINT "SouqProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "SouqProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqProductAttribute" ADD CONSTRAINT "SouqProductAttribute_productId_fkey" FOREIGN KEY ("productId") REFERENCES "SouqProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqProductVariant" ADD CONSTRAINT "SouqProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "SouqProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqProductReview" ADD CONSTRAINT "SouqProductReview_productId_fkey" FOREIGN KEY ("productId") REFERENCES "SouqProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqProductReview" ADD CONSTRAINT "SouqProductReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqCart" ADD CONSTRAINT "SouqCart_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqCartItem" ADD CONSTRAINT "SouqCartItem_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "SouqCart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqCartItem" ADD CONSTRAINT "SouqCartItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "SouqProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqOrder" ADD CONSTRAINT "SouqOrder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqOrderItem" ADD CONSTRAINT "SouqOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "SouqOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SouqOrderItem" ADD CONSTRAINT "SouqOrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "SouqProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
