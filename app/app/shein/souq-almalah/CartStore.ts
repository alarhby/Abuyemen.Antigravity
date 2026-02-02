import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  shippingFee: number;
  image: string;
  size: string;
  quantity: number;
  stockQuantity: number;
}

const CART_STORAGE_KEY = 'souq_almalah_cart';

export const souqAlmalahCartStore = {
  getCart: async (): Promise<CartItem[]> => {
    try {
      const data = await AsyncStorage.getItem(CART_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  addToCart: async (item: CartItem) => {
    try {
      const cart = await souqAlmalahCartStore.getCart();
      const existingIndex = cart.findIndex(i => i.productId === item.productId);
      
      const qtyToAdd = Number(item.quantity) || 1;
      const stockAvailable = Number(item.stockQuantity) || 0;

      if (existingIndex > -1) {
        // Update stock info to the latest from the server
        cart[existingIndex].stockQuantity = stockAvailable;
        
        const currentQty = Number(cart[existingIndex].quantity) || 0;
        if (currentQty + qtyToAdd <= stockAvailable) {
          cart[existingIndex].quantity = currentQty + qtyToAdd;
        } else {
          throw new Error(`وصلت للحد الأقصى من الكمية المتوفرة لهذا المنتج (${stockAvailable})`);
        }
      } else {
        if (qtyToAdd <= stockAvailable) {
          cart.push({ ...item, quantity: qtyToAdd, stockQuantity: stockAvailable });
        } else {
          throw new Error('الكمية المطلوبة غير متوفرة حالياً');
        }
      }
      
      await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      return cart;
    } catch (error: any) {
      console.error('SouqAlmalahCartStore.addToCart Error:', error);
      throw error;
    }
  },

  removeFromCart: async (productId: string) => {
    const cart = await souqAlmalahCartStore.getCart();
    const newCart = cart.filter(i => i.productId !== productId);
    await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newCart));
    return newCart;
  },

  updateQuantity: async (productId: string, quantity: number) => {
    const cart = await souqAlmalahCartStore.getCart();
    const item = cart.find(i => i.productId === productId);
    if (item) {
      if (quantity <= item.stockQuantity && quantity > 0) {
        item.quantity = quantity;
      }
    }
    await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    return cart;
  },

  clearCart: async () => {
    await AsyncStorage.removeItem(CART_STORAGE_KEY);
  }
};
