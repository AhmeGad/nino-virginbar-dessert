/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'en' | 'ar';

export type Category = 
  | 'hot_drinks' 
  | 'turkish_coffee' 
  | 'espresso' 
  | 'latte' 
  | 'cappuccino' 
  | 'flat_white' 
  | 'americano' 
  | 'tea' 
  | 'milk_tea' 
  | 'herbal_tea' 
  | 'cocoa' 
  | 'hot_chocolate' 
  | 'sahlab' 
  | 'ice_coffee' 
  | 'iced_latte' 
  | 'iced_cappuccino' 
  | 'flavored_coffee' 
  | 'caramel_frappe' 
  | 'chocolate_frappe' 
  | 'hazelnut_frappe' 
  | 'fresh_juice' 
  | 'mango_juice' 
  | 'mango_kiwi' 
  | 'strawberry_juice' 
  | 'guava_juice' 
  | 'lemon_mint' 
  | 'mojito' 
  | 'orange_juice' 
  | 'watermelon' 
  | 'avocado_with_nuts' 
  | 'hibiscus' 
  | 'tamarind' 
  | 'sobia';

export interface MenuItem {
  id: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price: number; // in EGP
  category: Category;
  image?: string; // base64 or local path fallback
  isAvailable: boolean;
  stock: number;
  initialStock: number;
  isFeatured?: boolean;
}

export type OrderStatus = 
  | 'pending'         // New Order
  | 'confirmed'       // Confirmed
  | 'preparing'       // Preparing
  | 'ready'           // Ready
  | 'out_for_delivery' // Out for Delivery
  | 'delivered'       // Delivered
  | 'cancelled';      // Cancelled

export interface OrderItem {
  menuItemId: string;
  name_en: string;
  name_ar: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId?: string; // Links to registered account if logged in
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  customerWhatsapp?: string;
  deliveryAddress: string;
  paymentMethod: 'cash' | 'card';
  paymentStatus: 'pending' | 'paid' | 'failed';
  createdAt: string;
  updatedAt: string;
  notes?: string;
  syncedOffline?: boolean;
  deliveryFee?: number;
  deliveryType: 'pickup' | 'delivery';
  couponCode?: string;
  discountAmount?: number;
  rating?: number;
  reviewComment?: string;
}

export interface AppSettings {
  appName: string;
  customLogoBase64?: string;
  ninoLogoEnabled: boolean;
  shopOpen: boolean;
  contactWhatsapp: string;
  locationNameEn: string;
  locationNameAr: string;
  deliveryFee: number;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  categorySales: { category: string; count: number; revenue: number }[];
  topItems: { id: string; name_en: string; name_ar: string; quantity: number; revenue: number }[];
  recentSalesData: { date: string; revenue: number; count: number }[];
}

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  favoriteProducts: string[]; // List of MenuItem IDs
  createdAt: string;
  segment?: 'new' | 'returning' | 'vip' | 'inactive';
}

export interface Coupon {
  code: string;
  type: 'percentage' | 'fixed' | 'buy1get1' | 'free_delivery';
  value: number; // e.g. 10 for 10%, 50 for 50 EGP
  minOrderAmount?: number;
  isActive: boolean;
  description_en: string;
  description_ar: string;
}

export interface MarketingCampaign {
  id: string;
  title_en: string;
  title_ar: string;
  message_en: string;
  message_ar: string;
  channel: 'whatsapp' | 'email' | 'push' | 'all';
  targetSegment: 'all' | 'new' | 'returning' | 'vip' | 'inactive';
  couponCode?: string;
  sentAt: string;
  status: 'draft' | 'sent';
}

export interface CustomerReview {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  approved: boolean;
}
