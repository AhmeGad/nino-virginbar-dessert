/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MenuItem, Order, OrderStatus, Category, AppSettings, AnalyticsSummary, Language } from '../types';
import { translations } from './LanguageSelector';
import Logo from './Logo';
import { 
  TrendingUp, 
  ShoppingBag, 
  Coffee, 
  Settings, 
  Plus, 
  Check, 
  Edit, 
  Trash2, 
  RefreshCw, 
  Truck, 
  Clock, 
  Inbox, 
  DollarSign, 
  AlertTriangle,
  Play,
  Volume2,
  VolumeX,
  Store,
  Upload,
  ArrowRight,
  Database,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const formatWhatsAppPhone = (phone: string) => {
  let clean = phone.replace(/\D/g, ''); // keep numbers only
  
  if (clean.startsWith('0')) {
    clean = '20' + clean.slice(1);
  } else if (!clean.startsWith('2') && clean.length === 10) {
    clean = '20' + clean;
  }
  return clean;
};

const getWhatsAppMessage = (order: Order, lang: Language) => {
  const shopName = "Nino - Virgin bar & dessert";
  const statusStr = order.status;
  const dFee = order.deliveryFee || 0;
  const subTotal = order.totalAmount - dFee;
  
  if (lang === 'ar') {
    let statusText = '';
    if (statusStr === 'pending') statusText = 'قيد المراجعة والتأكيد ⏳';
    else if (statusStr === 'preparing') statusText = 'قيد التحضير بكل حب 🍰☕';
    else if (statusStr === 'out_for_delivery') statusText = 'خارج للتوصيل مع المندوب الآن 🚴';
    else if (statusStr === 'delivered') statusText = 'تم تسليمه بنجاح! بالهناء والشفاء ❤️';
    else statusText = 'تم إلغاؤه ❌';

    let breakdownStr = `💰 تفاصيل الحساب:\n- الإجمالي الفرعي: ${subTotal} EGP\n- تكلفة خدمة التوصيل: ${dFee} EGP\n- الحساب الإجمالي المالي: ${order.totalAmount} EGP`;
    if (dFee === 0) {
      breakdownStr = `💰 تفاصيل الحساب:\n- الإجمالي (استلام من الفرع): ${order.totalAmount} EGP`;
    }

    return `مرحباً يا ${order.customerName}!\n\nنود إعلامك بأن حالة طلبك رقم #${order.id} من *${shopName}* قد تغيرت إلى:\n👈 *${statusText}*\n\n${breakdownStr}\n📍 العنوان: ${order.deliveryAddress}\n\nشكراً لاختيارك نينو! ✨`;
  } else {
    let statusText = '';
    if (statusStr === 'pending') statusText = 'Pending Approval ⏳';
    else if (statusStr === 'preparing') statusText = 'Under preparation with love 🍰☕';
    else if (statusStr === 'out_for_delivery') statusText = 'Out for delivery with courier, on its way! 🚴';
    else if (statusStr === 'delivered') statusText = 'Delivered successfully! Enjoy your meal ❤️';
    else statusText = 'Cancelled ❌';

    let breakdownStr = `💰 Payment Details:\n- Subtotal: ${subTotal} EGP\n- Delivery Charge: ${dFee} EGP\n- Grand Total Amount: ${order.totalAmount} EGP`;
    if (dFee === 0) {
      breakdownStr = `💰 Payment Details:\n- Total (Walk-In / Pickup): ${order.totalAmount} EGP`;
    }

    return `Hello ${order.customerName}!\n\nYour order #${order.id} status from *${shopName}* has been updated to:\n👉 *${statusText}*\n\n${breakdownStr}\n📍 Delivery Address: ${order.deliveryAddress}\n\nThank you for choosing Nino! ✨`;
  }
};

interface OwnerDashboardProps {
  currentLang: Language;
  menu: MenuItem[];
  orders: Order[];
  settings: AppSettings;
  onMenuUpdated: () => void;
  onSettingsUpdated: (newSettings: AppSettings) => void;
  onOrderStatusChanged: (orderId: string, status: OrderStatus, paymentStatus?: 'paid' | 'pending') => void;
  isOnline: boolean;
}

export default function OwnerDashboard({
  currentLang,
  menu,
  orders,
  settings,
  onMenuUpdated,
  onSettingsUpdated,
  onOrderStatusChanged,
  isOnline
}: OwnerDashboardProps) {
  const t = translations[currentLang];
  
  // Dashboard Subtabs
  const [activeTab, setActiveTab] = useState<'incoming' | 'menu' | 'analytics' | 'settings'>('incoming');
  
  // States
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [soundAlertEnabled, setSoundAlertEnabled] = useState(true);
  
  // Menu form
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [formData, setFormData] = useState({
    name_en: '',
    name_ar: '',
    description_en: '',
    description_ar: '',
    price: 45,
    category: 'fresh_juice' as Category,
    stock: 50,
    isAvailable: true
  });

  // Settings customizer state
  const [appTitle, setAppTitle] = useState(settings.appName);
  const [whatsappCell, setWhatsappCell] = useState(settings.contactWhatsapp);
  const [locEn, setLocEn] = useState(settings.locationNameEn);
  const [locAr, setLocAr] = useState(settings.locationNameAr);
  const [shopOpen, setShopOpen] = useState(settings.shopOpen);
  const [deliveryFee, setDeliveryFee] = useState(settings.deliveryFee !== undefined ? settings.deliveryFee : 50);

  const [simulatedChimePlaying, setSimulatedChimePlaying] = useState(false);

  // Load analytics summary
  const fetchAnalytics = async () => {
    try {
      setLoadingAnalytics(true);
      const res = await fetch('/api/analytics');
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.log("Error loading revenue analytics:", e);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [orders, menu]);

  // Audio simulation alert
  const playSimulatedChime = () => {
    if (!soundAlertEnabled) return;
    setSimulatedChimePlaying(true);
    setTimeout(() => setSimulatedChimePlaying(false), 900);
  };

  // Play audio when order list changes
  useEffect(() => {
    if (orders.length > 0 && orders[0].status === 'pending') {
      playSimulatedChime();
    }
  }, [orders.length]);

  // Save/Edit menu items
  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = editingItem ? `/api/menu/${editingItem.id}` : '/api/menu';
    const method = editingItem ? 'PUT' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        onMenuUpdated();
        setShowItemForm(false);
        setEditingItem(null);
        setFormData({
          name_en: '',
          name_ar: '',
          description_en: '',
          description_ar: '',
          price: 45,
          category: 'fresh_juice',
          stock: 50,
          isAvailable: true
        });
      }
    } catch (err) {
      alert("Error saving item to the database.");
    }
  };

  const startEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name_en: item.name_en,
      name_ar: item.name_ar,
      description_en: item.description_en,
      description_ar: item.description_ar,
      price: item.price,
      category: item.category,
      stock: item.stock,
      isAvailable: item.isAvailable
    });
    setShowItemForm(true);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm(currentLang === 'en' ? "Delete this menu item?" : "هل تريد بالتأكيد حذف هذا الصنف؟")) return;
    try {
      const res = await fetch(`/api/menu/${itemId}`, { method: 'DELETE' });
      if (res.ok) {
        onMenuUpdated();
      }
    } catch (err) {
      alert("Delete failed.");
    }
  };

  // Restock shortcut multiplier
  const triggerReplenish = async (item: MenuItem, amt: number) => {
    try {
      const nextQty = item.stock + amt;
      const res = await fetch(`/api/menu/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: nextQty })
      });
      if (res.ok) {
        onMenuUpdated();
      }
    } catch (e) {
      console.log(e);
    }
  };

  // Logo file drop base64 generator
  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const updatedS = { ...settings, customLogoBase64: base64String };
      
      try {
        const res = await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedS)
        });
        if (res.ok) {
          onSettingsUpdated(updatedS);
          alert(currentLang === 'en' ? "Branded Logo Updated Successfully!" : "تم تحديث شعار نينو الخاص بك بنجاح!");
        }
      } catch (err) {
        console.log(err);
      }
    };
    reader.readAsDataURL(file);
  };

  // Settings properties commit
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const model: AppSettings = {
      ...settings,
      appName: appTitle,
      contactWhatsapp: whatsappCell,
      locationNameEn: locEn,
      locationNameAr: locAr,
      shopOpen: shopOpen,
      deliveryFee: Number(deliveryFee)
    };

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(model)
      });
      if (res.ok) {
        onSettingsUpdated(model);
        alert(currentLang === 'en' ? "Settings saved locally." : "تم حفظ الإعدادات بنجاح بالمتجر.");
      }
    } catch (e) {
      alert("Settings write failed.");
    }
  };

  // Factory defaults recovery
  const triggerFactoryReset = async () => {
    if (!confirm(currentLang === 'en' ? "Restore original Nino menus? This will replace custom logs" : "إعادة طباعة المنيو الأصلي لنينو؟ هذا سيحذف التغييرات الخاصة بك.")) return;
    try {
      const res = await fetch('/api/settings/reset', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        onSettingsUpdated(data.settings);
        onMenuUpdated();
        alert("Nino original state recovered!");
      }
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="bg-black/95 text-gray-100 rounded-2xl min-h-[500px] border border-zinc-850 p-4 md:p-6 shadow-2xl relative" id="owner_dash_container">
      
      {/* Audio simulated alarm badge */}
      {simulatedChimePlaying && (
        <div className="absolute top-4 left-4 bg-amber-500 text-black font-extrabold text-[10px] px-3 py-1 rounded-full animate-bounce z-50 flex items-center gap-1">
          <Volume2 size={11} className="animate-spin" />
          <span>🔔 NEW ORDER CHIME ALARM</span>
        </div>
      )}

      {/* DASHBOARD BAR NAV */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-zinc-900 pb-4 mb-5" id="dash_nav_strip">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">
            <TrendingUp size={20} className="text-amber-500" />
          </div>
          <div className="text-left rtl:text-right">
            <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
              <span>{t.owner_dashboard}</span>
              <span className="text-[10px] bg-red-950/40 text-red-400 px-2 py-0.5 rounded border border-red-900 font-mono">Live Session</span>
            </h2>
            <p className="text-[11px] text-gray-400">Manage Menu, Incoming Deliveries, and Sales metrics</p>
          </div>
        </div>

        {/* Action Toggle audio / reset */}
        <div className="flex flex-wrap items-center gap-2" id="quick_panel_triggers">
          <button
            onClick={() => setSoundAlertEnabled(!soundAlertEnabled)}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              soundAlertEnabled 
                ? 'bg-zinc-900 text-amber-500 border-amber-500/30 hover:bg-zinc-800' 
                : 'bg-black text-gray-500 border-zinc-900'
            }`}
            title={soundAlertEnabled ? "Sound active on new orders" : "Screener alarm muted"}
            id="btn_sound_alert_toggle"
          >
            {soundAlertEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            onClick={fetchAnalytics}
            className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-gray-300 rounded-lg cursor-pointer border border-zinc-850"
            id="btn_refresh_analytics"
            title="Refresh current orders"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* HORIZONTAL MENU BAR */}
      <div className="flex overflow-x-auto gap-1 border-b border-zinc-900/40 pb-2 mb-5 scrollbar-none" id="owner_tabs_bar">
        {(['incoming', 'menu', 'analytics', 'settings'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
              activeTab === tab
                ? 'bg-amber-500 text-black font-extrabold shadow-sm'
                : 'bg-zinc-950/80 text-gray-400 hover:text-white hover:bg-zinc-900'
            }`}
            id={`tab_owner_${tab}`}
          >
            {tab === 'incoming' && `📦 ${t.orders_mgr} (${orders.length})`}
            {tab === 'menu' && `📋 ${t.menu_mgr}`}
            {tab === 'analytics' && `📊 ${t.analytics}`}
            {tab === 'settings' && `⚙️ ${t.settings}`}
          </button>
        ))}
      </div>

      {/* CONTENT AREA */}
      <div>
        
        {/* TABS 1: INCOMING CUSTOMER ORDERS */}
        {activeTab === 'incoming' && (
          <div className="flex flex-col gap-4 text-left rtl:text-right" id="tab_content_incoming">
            {orders.length === 0 ? (
              <div className="h-48 rounded-2xl bg-zinc-950 flex flex-col items-center justify-center text-center p-6 border border-zinc-900">
                <Inbox className="text-gray-600 animate-bounce mb-2" size={32} />
                <p className="text-xs text-gray-400">{t.no_orders}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {orders.map(order => {
                  const isPending = order.status === 'pending';
                  const isPreparing = order.status === 'preparing';
                  const isOut = order.status === 'out_for_delivery';
                  const isDone = order.status === 'delivered';
                  const isCancelled = order.status === 'cancelled';
                  
                  return (
                    <div 
                      key={order.id} 
                      className={`rounded-2xl p-4 bg-black border-2 transition-all flex flex-col justify-between ${
                        isPending ? 'border-amber-500/50 shadow-md shadow-amber-950/10' :
                        isPreparing ? 'border-yellow-500/30' :
                        isOut ? 'border-amber-500/40' :
                        isCancelled ? 'border-red-950 opacity-60' : 'border-zinc-900'
                      }`}
                      id={`order_pos_card_${order.id}`}
                    >
                      <div>
                        {/* Header metadata */}
                        <div className="flex items-center justify-between mb-3 border-b border-zinc-900/60 pb-2">
                          <div className="flex flex-col">
                            <span className="text-xs font-black text-white font-mono">{order.id}</span>
                            <span className="text-[9px] text-gray-500 font-mono">
                              {new Date(order.createdAt).toLocaleTimeString()} · {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {/* Payment condition tag */}
                            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase ${
                              order.paymentStatus === 'paid' 
                                ? 'bg-green-950 text-green-400 border border-green-900' 
                                : 'bg-red-950 text-red-400 border border-red-900'
                            }`}>
                              💳 {order.paymentMethod === 'card' ? 'Visa Authorized' : 'COD'} · {order.paymentStatus}
                            </span>

                            {/* Status Pill */}
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded capitalize ${
                              isPending ? 'bg-amber-500/20 text-amber-400' :
                              isPreparing ? 'bg-yellow-400/20 text-yellow-300' :
                              isOut ? 'bg-amber-500/20 text-amber-500' :
                              isCancelled ? 'bg-red-900/20 text-red-400' : 'bg-zinc-800 text-gray-400'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </div>

                        {/* Customer details info */}
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-300 bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-900 mb-3 font-sans">
                          <div>
                            <p className="text-[9px] font-black text-gray-500 UPPERCASE">{t.fullName}</p>
                            <p className="font-bold text-white leading-tight mt-0.5">{order.customerName}</p>
                          </div>
                          <div>
                            <p className="text-[9px] font-black text-gray-500 UPPERCASE">{t.phoneLabel}</p>
                            <p className="font-mono text-amber-500 font-bold leading-none mt-0.5">{order.customerPhone}</p>
                          </div>
                          <div className="col-span-2 border-t border-zinc-900 pt-1.5 mt-0.5">
                            <p className="text-[9px] font-black text-gray-500 UPPERCASE">{t.addressLabel}</p>
                            <p className="text-gray-300 italic truncate">{order.deliveryAddress}</p>
                          </div>
                          {order.notes && (
                            <div className="col-span-2 bg-yellow-950/10 border-l-2 border-yellow-500/40 p-1.5 px-2 rounded-r-md mt-1">
                              <p className="text-[8px] font-bold text-yellow-400">CUSTOMER INSTRUCTIONS:</p>
                              <p className="text-[10px] text-gray-400 mt-0.5 font-medium">{order.notes}</p>
                            </div>
                          )}

                          {/* Quick WhatsApp update action button */}
                          <div className="col-span-2 border-t border-zinc-900/60 pt-2 mt-2">
                            <a
                              href={`https://wa.me/${formatWhatsAppPhone(order.customerPhone)}?text=${encodeURIComponent(getWhatsAppMessage(order, currentLang))}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center gap-2 py-2 px-3 bg-green-600 hover:bg-green-500 text-white font-black text-[11px] uppercase rounded-xl transition-all shadow-md shadow-green-950/25 cursor-pointer"
                              id={`btn_whatsapp_trigger_${order.id}`}
                            >
                              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.261 2.268 3.51 5.28 3.51 8.49 0 6.66-5.337 11.999-11.993 11.999-2.004-.001-3.972-.5-5.733-1.448L0 24zm6.59-15.011c-.118-.261-.243-.266-.356-.271-.1-.004-.214-.004-.329-.004-.115 0-.302.043-.46.214-.158.171-.604.59-.604 1.44 0 .85.618 1.672.704 1.787.086.115 1.217 1.859 2.948 2.607.412.178.733.284.983.364.413.131.789.112 1.087.068.331-.05 1.015-.414 1.157-.814.143-.4.143-.743.101-.814-.043-.071-.158-.114-.329-.2-.171-.085-1.015-.5-1.172-.557-.158-.056-.273-.085-.388.085-.115.172-.446.557-.546.671-.101.114-.201.129-.372.043-.172-.085-.724-.266-1.38-1.452-.51-.455-.855-1.017-.954-1.189-.101-.171-.011-.264.075-.349.077-.076.171-.2.258-.3.086-.1.115-.171.172-.286.058-.114.029-.214-.014-.3-.043-.085-.388-.934-.531-1.278z"/>
                              </svg>
                              <span>{currentLang === 'en' ? "Send Status to Customer WhatsApp" : "إرسال التحديث لـواتساب الزبون 💬"}</span>
                            </a>
                          </div>
                        </div>

                        {/* Order Items ordered basket */}
                        <div className="flex flex-col gap-1.5 pl-1 mb-4">
                          {order.items.map((it, itemIdx) => (
                            <div key={itemIdx} className="flex justify-between items-center text-xs">
                              <div className="flex items-center gap-1.5">
                                <span className="bg-zinc-900 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-amber-500">
                                  {it.quantity}x
                                </span>
                                <span className="font-semibold text-gray-200">
                                  {currentLang === 'en' ? it.name_en : it.name_ar}
                                </span>
                              </div>
                              <span className="font-mono text-gray-400">{it.price * it.quantity} EGP</span>
                            </div>
                          ))}
                          <div className="border-t border-zinc-900/60 mt-2 pt-2 flex justify-between text-xs font-extrabold text-white">
                            <span>TOTAL INVOICE AMOUNT</span>
                            <span className="text-amber-500 font-mono text-sm">{order.totalAmount} EGP</span>
                          </div>
                        </div>
                      </div>

                      {/* POS Actions buttons status progression */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-zinc-900/60 pt-3 mt-1" id="order_actions_bar">
                        {isPending && (
                          <button
                            onClick={() => onOrderStatusChanged(order.id, 'preparing')}
                            className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-black text-[11px] font-black rounded-lg cursor-pointer flex items-center justify-center gap-1"
                            id={`btn_action_prepare_${order.id}`}
                          >
                            <Coffee size={12} />
                            <span>ACCEPT & PREPARE</span>
                          </button>
                        )}

                        {isPreparing && (
                          <button
                            onClick={() => onOrderStatusChanged(order.id, 'out_for_delivery')}
                            className="flex-1 py-2 bg-yellow-400 hover:bg-yellow-350 text-black text-[11px] font-black rounded-lg cursor-pointer flex items-center justify-center gap-1"
                            id={`btn_action_dispatch_${order.id}`}
                          >
                            <Truck size={12} />
                            <span>SEND WITH COURIER</span>
                          </button>
                        )}

                        {isOut && (
                          <button
                            onClick={() => onOrderStatusChanged(order.id, 'delivered', 'paid')}
                            className="flex-1 py-2 bg-green-500 hover:bg-green-450 text-white text-[11px] font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1"
                            id={`btn_action_deliver_${order.id}`}
                          >
                            <Check size={12} />
                            <span>DELIVERY COMPLETED</span>
                          </button>
                        )}

                        {/* Cancellation fallback */}
                        {!isDone && !isCancelled && (
                          <button
                            onClick={() => onOrderStatusChanged(order.id, 'cancelled')}
                            className="px-2.5 py-2 bg-zinc-900 hover:bg-red-950/20 text-gray-500 hover:text-red-400 text-[10px] rounded-lg cursor-pointer"
                            title="Cancel Order Receipt"
                          >
                            CANCEL
                          </button>
                        )}

                        {/* Completed order receipt summary */}
                        {isDone && (
                          <div className="w-full bg-green-950/10 border border-green-900 rounded-lg p-2 text-center text-green-400 text-[10px] font-bold flex items-center justify-center gap-1">
                            <Check size={11} />
                            <span>DELIVERED & REVENUE ARCHIVED</span>
                          </div>
                        )}
                        {isCancelled && (
                          <div className="w-full bg-red-950/10 border border-red-950 rounded-lg p-2 text-center text-red-400 text-[10px] font-bold">
                            ORDER EXPIRED / CANCELLED LISTS
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MENU CATALOG CRUD MANAGER */}
        {activeTab === 'menu' && (
          <div className="flex flex-col gap-4 text-left rtl:text-right" id="tab_content_menu">
            
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-2 flex-wrap gap-2">
              <h3 className="text-sm font-black text-white">{t.menu_mgr} ({menu.length} items)</h3>
              <button
                onClick={() => { setEditingItem(null); setShowItemForm(true); }}
                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-black text-xs font-black rounded-lg cursor-pointer flex items-center gap-1"
                id="btn_add_menu_item_modal_open"
              >
                <Plus size={12} strokeWidth={3} />
                <span>{t.add_item}</span>
              </button>
            </div>

            {/* EXPANDABLE MENU ITEM FORM MODAL */}
            {showItemForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-3"
                id="menu_item_editor_panel"
              >
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2 mb-1">
                  <span className="text-xs font-black text-amber-500 uppercase">
                    {editingItem ? t.edit_item : t.add_item}
                  </span>
                  <button 
                    onClick={() => { setShowItemForm(false); setEditingItem(null); }}
                    className="p-1 text-gray-500 hover:text-white rounded cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>

                <form onSubmit={handleSaveMenuItem} className="grid grid-cols-1 md:grid-cols-2 gap-3" id="form_menu_crud">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400">{t.name_en}</label>
                    <input
                      type="text"
                      required
                      value={formData.name_en}
                      onChange={e => setFormData({ ...formData, name_en: e.target.value })}
                      className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs font-medium text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400">{t.name_ar}</label>
                    <input
                      type="text"
                      required
                      value={formData.name_ar}
                      onChange={e => setFormData({ ...formData, name_ar: e.target.value })}
                      className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs font-medium text-white focus:outline-none focus:border-amber-500 text-right"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400">{t.desc_en}</label>
                    <input
                      type="text"
                      value={formData.description_en}
                      onChange={e => setFormData({ ...formData, description_en: e.target.value })}
                      className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400">{t.desc_ar}</label>
                    <input
                      type="text"
                      value={formData.description_ar}
                      onChange={e => setFormData({ ...formData, description_ar: e.target.value })}
                      className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none text-right"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400">{t.price} (EGP)</label>
                    <input
                      type="number"
                      required
                      value={formData.price}
                      onChange={e => setFormData({ ...formData, price: Number(e.target.value) || 0 })}
                      className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400">{t.initial_stock}</label>
                    <input
                      type="number"
                      required
                      value={formData.stock}
                      onChange={e => setFormData({ ...formData, stock: Number(e.target.value) || 0 })}
                      className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400">{t.item_category}</label>
                    <select
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                      className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none"
                    >
                      <option value="fresh_juice">🍹 {t.fresh_juice}</option>
                      <option value="ice_coffee">☕❄️ {t.ice_coffee}</option>
                      <option value="hot_drinks">🔥🍵 {t.hot_drinks}</option>
                    </select>
                  </div>

                  {/* Toggle availability checkbox */}
                  <div className="flex items-center gap-2 mt-4 pl-1">
                    <input
                      type="checkbox"
                      id="check_is_available"
                      checked={formData.isAvailable}
                      onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
                      className="h-4 w-4 bg-black border border-zinc-900 rounded cursor-pointer accent-amber-500"
                    />
                    <label htmlFor="check_is_available" className="text-xs font-bold text-gray-300 select-none cursor-pointer">
                      {t.is_available}
                    </label>
                  </div>

                  <div className="md:col-span-2 flex justify-end gap-2 border-t border-zinc-900 pt-3 mt-1">
                    <button
                      type="button"
                      onClick={() => { setShowItemForm(false); setEditingItem(null); }}
                      className="px-4 py-1.5 bg-zinc-900 text-gray-400 text-xs rounded-lg transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-1.5 bg-amber-500 hover:bg-amber-600 text-black text-xs font-black rounded-lg transition-all cursor-pointer"
                    >
                      {t.save_item}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Menu List Table */}
            <div className="bg-zinc-950/80 rounded-2xl border border-zinc-900 overflow-hidden" id="menu_catalog_rendered_table">
              {menu.map(item => (
                <div 
                  key={item.id} 
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 border-b border-zinc-900 gap-3 hover:bg-zinc-900/35 transition-colors"
                  id={`pos_menu_row_${item.id}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl p-1 bg-black rounded-xl">
                      {item.category === 'fresh_juice' ? '🍹' :
                       item.category === 'ice_coffee' ? '☕' :
                       item.category === 'hot_drinks' ? '🍵' : '🍰'}
                    </span>
                    <div className="text-left rtl:text-right">
                      <p className="text-sm font-bold text-white flex items-center gap-2">
                        <span>{item.name_en}</span>
                        <span className="text-gray-500 font-normal">| {item.name_ar}</span>
                      </p>
                      <p className="text-[10px] text-gray-500 mt-0.5">{item.description_en}</p>
                      
                      {/* Inventory Count Indicator Badge with Quick Restocker */}
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded leading-none ${
                          item.stock === 0 
                            ? 'bg-red-950 text-red-400 border border-red-900' 
                            : item.stock <= 5 
                              ? 'bg-amber-950 text-amber-400 border border-amber-900' 
                              : 'bg-zinc-900 text-gray-400'
                        }`}>
                          {t.stock}: {item.stock} / {item.initialStock}
                        </span>

                        {/* Fast stock up buttons */}
                        <button
                          onClick={() => triggerReplenish(item, 10)}
                          className="bg-zinc-900 hover:bg-zinc-800 text-gray-300 text-[9px] font-black p-0.5 px-2 rounded hover:text-amber-500 cursor-pointer"
                        >
                          +10 Restock
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 justify-end w-full sm:w-auto">
                    <span className="font-mono text-sm font-extrabold text-amber-500">{item.price} EGP</span>
                    
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(item)}
                        className="p-1 px-2 border border-zinc-800 text-gray-400 hover:text-amber-500 hover:bg-zinc-900 rounded-md cursor-pointer"
                        title="Edit Item details"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1 px-2 border border-zinc-800 text-gray-500 hover:text-red-400 hover:bg-red-950/20 rounded-md cursor-pointer"
                        title="Delete Item"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ANALYTICS GRAPHS & REPORT PANEL */}
        {activeTab === 'analytics' && (
          <div className="flex flex-col gap-4 text-left rtl:text-right animate-fadeIn" id="tab_content_analytics">
            {loadingAnalytics || !analytics ? (
              <div className="h-48 rounded-2xl bg-zinc-950 flex items-center justify-center">
                <div className="animate-spin h-5 w-5 border-2 border-amber-500 border-t-transparent rounded-full"></div>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                
                {/* Scorecards grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900">
                    <span className="text-[10px] font-black text-gray-500 uppercase block">{t.stats_revenue}</span>
                    <span className="text-xl font-mono font-black text-amber-500 mt-1 block">
                      EGP {analytics.totalRevenue.toLocaleString()}
                    </span>
                    <span className="text-[9px] text-gray-400 block mt-0.5">All approved and processed bars</span>
                  </div>

                  <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900">
                    <span className="text-[10px] font-black text-gray-500 uppercase block">{t.stats_orders}</span>
                    <span className="text-xl font-mono font-black text-white mt-1 block">
                      {analytics.totalOrders}
                    </span>
                    <span className="text-[9px] text-gray-400 block mt-0.5">Including pending + delivered</span>
                  </div>

                  <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900">
                    <span className="text-[10px] font-black text-gray-500 uppercase block">{t.stats_aov}</span>
                    <span className="text-xl font-mono font-black text-amber-400 mt-1 block">
                      EGP {analytics.averageOrderValue}
                    </span>
                    <span className="text-[9px] text-gray-400 block mt-0.5">Mean checkout cart volume</span>
                  </div>
                </div>

                {/* VISUAL CHARTS MODULE (HAND CRAFTED SKETCH-STYLE HIGH DEFINITION SVGs!) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Chart 1: Revenue trend over dates */}
                  <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold text-white uppercase tracking-wider mb-1">{t.weekly_trend}</h4>
                      <p className="text-[10px] text-gray-500 mb-4">Past 7 Operational Days Revenue Stream Graph</p>
                    </div>

                    {/* Styled Sketch Line Graph SVG */}
                    <div className="h-44 w-full relative pt-1" id="svg_report_trend_render">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 300 120">
                        {/* Horizontal Guides */}
                        <line x1="0" y1="20" x2="300" y2="20" stroke="#222" strokeDasharray="3,3" />
                        <line x1="0" y1="60" x2="300" y2="60" stroke="#222" strokeDasharray="3,3" />
                        <line x1="0" y1="100" x2="300" y2="100" stroke="#333" />

                        {/* Generating coordinate plot nodes */}
                        {(() => {
                           const maxRev = Math.max(...analytics.recentSalesData.map(d => d.revenue), 100);
                           const points = analytics.recentSalesData.map((d, index) => {
                             const x = (index / 6) * 300;
                             const y = 100 - (d.revenue / maxRev) * 80; // scale to fit
                             return { x, y, labels: d.date.split('-')[2] + '/' + d.date.split('-')[1], val: d.revenue };
                           });

                           const pathStr = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                           return (
                             <>
                               {/* Filled Gradient Underlay */}
                               <path 
                                 d={`${pathStr} L 300 100 L 0 100 Z`} 
                                 fill="url(#amberGradient)" 
                                 className="opacity-15"
                               />
                               {/* Line path */}
                               <path 
                                 d={pathStr} 
                                 fill="none" 
                                 stroke="#f59e0b" 
                                 strokeWidth="3.5" 
                                 strokeLinecap="round" 
                                 strokeLinejoin="round" 
                               />

                               {/* Target Nodes */}
                               {points.map((p, i) => (
                                 <g key={i}>
                                   <circle cx={p.x} cy={p.y} r="4" fill="#000" stroke="#f59e0b" strokeWidth="2.5" />
                                   
                                   {/* Floating Value helper on top node */}
                                   {p.val > 0 && (
                                     <text x={p.x} y={p.y - 8} fontSize="7" fill="#f59e0b" textAnchor="middle" fontWeight="bold">
                                       {p.val}ج
                                     </text>
                                   )}

                                   {/* Dates footer labels */}
                                   <text x={p.x} y="112" fontSize="7" fill="#666" textAnchor="middle">
                                     {p.labels}
                                   </text>
                                 </g>
                               ))}

                               <defs>
                                 <linearGradient id="amberGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                   <stop offset="0%" stopColor="#f59e0b" />
                                   <stop offset="100%" stopColor="#000" />
                                 </linearGradient>
                               </defs>
                             </>
                           );
                        })()}
                      </svg>
                    </div>
                  </div>

                  {/* Chart 2: Top Selling signature item drinks */}
                  <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold text-white uppercase tracking-wider mb-1">{t.top_items}</h4>
                      <p className="text-[10px] text-gray-500 mb-4">Ranked Signature Nino drinks sold in count</p>
                    </div>

                    <div className="flex-1 flex flex-col gap-3 justify-center">
                      {analytics.topItems.length === 0 ? (
                        <p className="text-[10px] text-gray-500 text-center italic py-10">Sales figures pending checkout submissions</p>
                      ) : (
                        analytics.topItems.map((item, index) => {
                          const maxQty = Math.max(...analytics.topItems.map(i => i.quantity), 1);
                          const widthPct = (item.quantity / maxQty) * 100;
                          
                          return (
                            <div key={item.id} className="flex flex-col gap-1.5 text-xs text-gray-300">
                              <div className="flex justify-between text-[11px]">
                                <span className="font-bold text-white max-w-[120px] truncate">
                                  {index + 1}. {currentLang === 'en' ? item.name_en : item.name_ar}
                                </span>
                                <span className="font-mono text-amber-500 font-black leading-none">
                                  {item.quantity} units · {item.revenue} EGP
                                </span>
                              </div>
                              <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-850">
                                <div 
                                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full transition-all duration-1000"
                                  style={{ width: `${widthPct}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                </div>

              </div>
            )}
          </div>
        )}

        {/* TAB 4: GENERAL APP & LOGO CONFIG SETTINGS */}
        {activeTab === 'settings' && (
          <div className="text-left rtl:text-right flex flex-col gap-5" id="tab_content_settings">
            
            {/* Custom Logo Uploader Sandbox */}
            <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900 flex flex-col gap-4">
              <div className="border-b border-zinc-900 pb-2.5">
                <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">{t.logo_upload}</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">{t.logo_upload_desc}</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <Logo customLogoBase64={settings.customLogoBase64} size="md" />

                <div className="flex-1 w-full">
                  <label 
                    className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-zinc-800 rounded-xl hover:border-amber-500/40 transition-colors cursor-pointer bg-black/40 group text-center"
                    id="logo_drag_zone"
                  >
                    <Upload size={18} className="text-gray-500 group-hover:text-amber-500 transition-colors mb-1" />
                    <span className="text-[11px] text-gray-400 font-semibold uppercase group-hover:text-white">Choose Image</span>
                    <span className="text-[9px] text-gray-500 mt-0.5">JPG, PNG under 1MB limits</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleLogoFileChange} 
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Config Fields */}
            <form onSubmit={handleSaveSettings} className="bg-zinc-950 rounded-2xl p-4 border border-zinc-900 flex flex-col gap-4" id="form_owner_settings">
              <div className="border-b border-zinc-900 pb-2.5">
                <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">{t.settings}</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Operational controls and contacts config</p>
              </div>

              {/* Toggle shop open/closed */}
              <div className="bg-black/40 p-3 rounded-xl border border-zinc-900 flex items-center justify-between">
                <div>
                  <label className="text-xs font-black text-white block uppercase tracking-wide">{t.shop_status}</label>
                  <span className="text-[10px] text-gray-500 block">Controls closed/open labels for client headers</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShopOpen(!shopOpen)}
                  className={`px-4 py-2 font-black rounded-lg text-xs cursor-pointer transition-all border ${
                    shopOpen 
                      ? 'bg-green-950/40 border-green-800 text-green-400' 
                      : 'bg-red-950/40 border-red-850 text-red-400 animate-pulse'
                  }`}
                  id="btn_toggle_door_visibility"
                >
                  {shopOpen ? 'OPEN NOW' : 'CLOSED NOW'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Application Branding Name</label>
                  <input
                    type="text"
                    required
                    value={appTitle}
                    onChange={e => setAppTitle(e.target.value)}
                    className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs font-bold text-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1 text-left">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">{t.whatsapp_contact}</label>
                  <input
                    type="text"
                    required
                    value={whatsappCell}
                    onChange={e => setWhatsappCell(e.target.value)}
                    placeholder="e.g. 201152263135"
                    className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1 md:col-span-2 text-left">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Shop Location Coordinates (En)</label>
                  <input
                    type="text"
                    required
                    value={locEn}
                    onChange={e => setLocEn(e.target.value)}
                    className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1 md:col-span-2 text-right">
                  <label className="text-[10px] font-bold text-gray-400 uppercase text-left">Shop Location Coordinates (Ar)</label>
                  <input
                    type="text"
                    required
                    value={locAr}
                    onChange={e => setLocAr(e.target.value)}
                    className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none text-right"
                  />
                </div>

                <div className="flex flex-col gap-1 md:col-span-2 text-left">
                  <label className="text-[10px] font-bold text-amber-500 uppercase">
                    {currentLang === 'en' ? 'Delivery Service Charge (EGP)' : 'تكلفة خدمة التوصيل (ج.م)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={deliveryFee}
                    onChange={e => setDeliveryFee(Math.max(0, Number(e.target.value)))}
                    className="px-2.5 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs font-bold text-white focus:outline-none font-mono"
                  />
                </div>

              </div>

              <div className="border-t border-zinc-900 pt-3 flex flex-wrap justify-between items-center gap-2">
                <button
                  type="button"
                  onClick={triggerFactoryReset}
                  className="px-3 py-1.5 bg-red-950/20 border border-red-900/40 text-red-400 font-bold rounded-lg text-[10px] uppercase transition-all cursor-pointer hover:bg-red-900/40"
                  id="btn_factory_reset_menu"
                >
                  ⚠️ {t.restore_default}
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all active:scale-[0.98]"
                  id="btn_save_owner_settings"
                >
                  SAVE CONTROLS
                </button>
              </div>

            </form>
          </div>
        )}

      </div>

    </div>
  );
}
