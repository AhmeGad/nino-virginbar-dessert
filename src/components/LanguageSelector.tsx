/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Language } from '../types';
import { Globe, RefreshCw } from 'lucide-react';

// Entire translation dictionary for the app
export const translations = {
  en: {
    title: "Nino - Virgin bar & dessert",
    tagline: "Your Favorite Spot, Anytime",
    location: "9th district, Al Baraka Mall, Area 4, Cairo",
    whatsapp: "WhatsApp Us",
    phone: "Call Now",
    menu: "Menu",
    categories: "Categories",
    fresh_juice: "Fresh Juice",
    ice_coffee: "Ice Coffee",
    hot_drinks: "Hot Drinks",
    addToCart: "Add to Cart",
    cart: "Shopping Cart",
    cartEmpty: "Your cart is empty. Refresh yourself to something delicious!",
    total: "Total",
    checkoutButton: "Proceed to Checkout",
    placeOrder: "Confirm & Place Order",
    customerInfo: "Customer Information",
    fullName: "Full Name",
    phoneLabel: "Phone Number (Egypt cell)",
    addressLabel: "Delivery Address (or Walk-In Details)",
    notesLabel: "Special Notes / Directions",
    paymentMethod: "Payment Method",
    cashOnDelivery: "Cash on Delivery",
    creditCard: "Secure Credit Card Simulation",
    cardInfo: "Secure Payment Fields",
    cardNumber: "Card Number",
    expiryDate: "Expiry Date (MM/YY)",
    cvv: "CVV",
    cardName: "Billing Name on Card",
    payWithCard: "Authorize Simulated Payment",
    processing: "Processing secure token...",
    paymentSuccess: "Credit Card Payment Confirmed!",
    paymentFailed: "Payment authorization failed. Choose Cash instead.",
    orderPlaced: "Order Placed Successfully!",
    orderIdText: "Your Order ID:",
    trackingProgress: "Order Tracking Timeline",
    statusPending: "Pending Approval",
    statusPreparing: "Preparing with love",
    statusOutForDelivery: "Out with courier",
    statusDelivered: "Freshly Delivered!",
    statusCancelled: "Order Cancelled",
    owner_dashboard: "Owner Dashboard",
    orders_mgr: "Orders Manager",
    menu_mgr: "Menu Catalog",
    analytics: "Sales & Shop Analytics",
    inventory: "Inventory & Stock levels",
    settings: "Shop Settings",
    stock: "In Stock",
    lowStock: "Low Stock!",
    outOfStock: "Sold Out",
    restock: "Restock Item",
    price: "Price",
    add_item: "Add Menu Item",
    edit_item: "Edit Menu Item",
    delete_item: "Delete Item",
    save_item: "Save Changes",
    name_en: "Name (English)",
    name_ar: "Name (Arabic)",
    desc_en: "Description (English)",
    desc_ar: "Description (Arabic)",
    item_category: "Category",
    initial_stock: "Initial Stock Count",
    is_available: "Available / Visible",
    stats_revenue: "Total Sales Revenue",
    stats_orders: "Total Orders Count",
    stats_aov: "Average Order Value",
    top_items: "Signature Drink sales count",
    weekly_trend: "Operational Revenue (EGP)",
    shop_status: "Bar Open/Closed Status",
    logo_upload: "Customize Branding Logo",
    logo_upload_desc: "Drop or select custom JPG/PNG image to dynamically brand your Nino app headers",
    restore_default: "Restore Factory Nino Menu Defaults",
    whatsapp_contact: "Store WhatsApp Number",
    offline_warn: "Offline Mode Active. Your orders will be securely stored locally & synchronized automatically once connection is restored.",
    offline_sync_btn: "Sync Local Offline Logs",
    offline_toast: "Synchronized offline order with server database!",
    push_alert: "Simulate Incoming Customer Order Notification",
    no_orders: "No incoming orders yet.",
    customer_view: "Switch to Customer View",
    order_now_alert: "Tap Call to reserve now:",
    owner_login_title: "Secure Business Owner Authentication",
    owner_login_desc: "Access restricted strictly to Nino registered business owners.",
    owner_email: "Registered Email Address",
    owner_password: "Owner Security PIN",
    owner_login_btn: "Authorize Owner Access",
    owner_login_error: "Unauthorized: Invalid owner email or PIN",
    owner_logout_btn: "Secure Sign Out",
    delivery_fee: "Delivery Fee",
    subtotal: "Subtotal",
    with_delivery: "Total (with delivery)"
  },
  ar: {
    title: "نينو - مشروبات وحلويات",
    tagline: "مكانك المفضل في أي وقت",
    location: "الحي التاسع، مول البركة، المنطقة الرابعة، القاهرة",
    whatsapp: "تواصل معنا واتساب",
    phone: "اتصل الآن",
    menu: "قائمة المأكولات",
    categories: "الأقسام",
    fresh_juice: "عصير فريش",
    ice_coffee: "آيس كوفي",
    hot_drinks: "مشروبات ساخنة",
    addToCart: "أضف إلى السلة",
    cart: "سلة المشتريات",
    cartEmpty: "سلتك فارغة حالياً. انعش يومك بطلب لذيذ!",
    total: "الإجمالي",
    checkoutButton: "الذهاب لصفحة الدفع",
    placeOrder: "تأكيد وإرسال الطلب",
    customerInfo: "بيانات العميل والتوصيل",
    fullName: "الاسم الكامل",
    phoneLabel: "رقم الهاتف المحمول",
    addressLabel: "عنوان التوصيل (أو تفاصيل الاستلام)",
    notesLabel: "ملاحظات خاصة تفصيلية",
    paymentMethod: "طريقة الدفع التفضيلية",
    cashOnDelivery: "الدفع نقداً عند الاستلام",
    creditCard: "دفع آمن بالبطاقة الائتمانية",
    cardInfo: "بيانات بطاقة الدفع المؤمنة",
    cardNumber: "رقم البطاقة الائتمانية",
    expiryDate: "تاريخ الانتهاء (الشهر / السنة)",
    cvv: "الرمز السري (CVV)",
    cardName: "الاسم المكتوب على البطاقة",
    payWithCard: "ترخيص دفع تجريبي مؤمن",
    processing: "جارٍ توليد رمز الدفع الآمن...",
    paymentSuccess: "تم تأكيد الدفع الائتماني بنجاح!",
    paymentFailed: "فشل ترخيص البطاقة. يرجى اختيار الدفع عند الاستلام.",
    orderPlaced: "تم تقديم طلبك بنجاح ونقلهم للمطبخ!",
    orderIdText: "رقم الطلب الخاص بك:",
    trackingProgress: "جدول تتبع مسار الطلب المباشر",
    statusPending: "بانتظار موافقة الإدارة",
    statusPreparing: "جاري التحضير بكل حب",
    statusOutForDelivery: "مع سائق التوصيل الآن",
    statusDelivered: "تم التوصيل طازجاً وساخناً!",
    statusCancelled: "تم إلغاء الطلب",
    owner_dashboard: "لوحة تحكم الإدارة",
    orders_mgr: "إدارة الطلبات الواردة",
    menu_mgr: "كتالوج الأصناف",
    analytics: "إحصائيات المبيعات والمتجر",
    inventory: "المخزون والتوفر المباشر",
    settings: "إعدادات المتجر",
    stock: "الكمية المتاحة",
    lowStock: "مخزون منخفض جداً!",
    outOfStock: "نفذت الكمية",
    restock: "إعادة تعبئة المخزون",
    price: "السعر",
    add_item: "إضافة صنف جديد",
    edit_item: "تعديل الصنف الحالي",
    delete_item: "حذف الصنف",
    save_item: "حفظ التعديلات",
    name_en: "الاسم بالإنجليزية",
    name_ar: "الاسم بالعربية",
    desc_en: "الوصف بالإنجليزية",
    desc_ar: "الوصف بالعربية",
    item_category: "القسم المناسب",
    initial_stock: "الكمية الابتدائية بالمخزون",
    is_available: "متاح ومقروء بالمنيو",
    stats_revenue: "إجمالي إيرادات المبيعات",
    stats_orders: "إجمالي عدد الطلبات",
    stats_aov: "متوسط قيمة الطلب الواحد",
    top_items: "أعلى المبيعات حسب الصنف",
    weekly_trend: "تطور الإيرادات التشغيلية (ج.م)",
    shop_status: "حالة استقبال الطلبات بالبار",
    logo_upload: "تخصيص شعار المتجر",
    logo_upload_desc: "اسحب وأسقط أو اختر شعار PNG لتغيير هوية التطبيق وتطبيق علامتك التجارية",
    restore_default: "استعادة منيو نينو الأساسي الافتراضي",
    whatsapp_contact: "رقم واتساب المتخص للفرع",
    offline_warn: "أنت خارج التغطية حالياً. سيتم حفظ طلبك محلياً بشكل مؤمن وإرساله تلقائياً فور عودة الإنترنت.",
    offline_sync_btn: "مزامنة السجلات المحلية المعلقة",
    offline_toast: "تمت مزامنة جميع الطلبات المعلقة بنجاح مع الخادم!",
    push_alert: "محاكاة إشعار جديد بطلب عميل",
    no_orders: "لا توجد طلبات جديدة حالياً.",
    customer_view: "التحويل لواجهة الزبائن",
    order_now_alert: "اضغط للاتصال والحجز الفوري:",
    owner_login_title: "تسجيل الدخول الآمن لمالك المبادرة",
    owner_login_desc: "الوصول مقتصر تماماً ومحمي لمالك متجر نينو المسجل.",
    owner_email: "البريد الإلكتروني التجاري المسجل",
    owner_password: "الرمز السري لمالك المتجر (PIN)",
    owner_login_btn: "تسجيل دخول وتأكيد الهوية",
    owner_login_error: "غير مصرح: البريد الإلكتروني أو الرمز السري للمالك غير صحيح",
    owner_logout_btn: "تسجيل خروج آمن",
    delivery_fee: "تكلفة خدمة التوصيل",
    subtotal: "الإجمالي الفرعي",
    with_delivery: "الإجمالي شامل التوصيل"
  }
};

interface LanguageSelectorProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  className?: string;
}

export default function LanguageSelector({ currentLang, onLanguageChange, className = '' }: LanguageSelectorProps) {
  return (
    <div className={`flex items-center space-x-1 ${className}`} id="lang_toggle_container">
      <button
        onClick={() => onLanguageChange('en')}
        className={`px-3 py-1.5 rounded-l-md text-xs font-semibold cursor-pointer border border-amber-500/20 flex items-center gap-1 transition-all ${
          currentLang === 'en'
            ? 'bg-amber-500 text-black font-extrabold shadow-sm'
            : 'bg-black text-gray-400 hover:text-amber-500'
        }`}
        id="btn_lang_en"
        title="Switch to English"
      >
        <Globe size={11} />
        EN
      </button>
      <button
        onClick={() => onLanguageChange('ar')}
        className={`px-3 py-1.5 rounded-r-md text-xs font-semibold cursor-pointer border-t border-b border-r border-amber-500/20 flex items-center gap-1 transition-all ${
          currentLang === 'ar'
            ? 'bg-amber-500 text-black font-extrabold shadow-sm'
            : 'bg-black text-gray-400 hover:text-amber-500'
        }`}
        id="btn_lang_ar"
        title="تغيير للغة العربية"
      >
        <span>AR</span>
        <Globe size={11} />
      </button>
    </div>
  );
}
