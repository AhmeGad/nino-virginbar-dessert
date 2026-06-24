/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MenuItem, Order, AppSettings, Language, OrderStatus } from './types';
import Logo from './components/Logo';
import LanguageSelector, { translations } from './components/LanguageSelector';
import OfflineSim from './components/OfflineSim';
import CustomerView from './components/CustomerView';
import OwnerDashboard from './components/OwnerDashboard';
import { 
  User, 
  Settings, 
  MapPin, 
  Bell, 
  CheckCircle, 
  AlertCircle, 
  Wifi, 
  Eye, 
  Store 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Simulated Push Notification Model
interface PushNotification {
  id: string;
  type: 'order_status' | 'new_order' | 'inventory_alert';
  title: string;
  body: string;
  createdAt: string;
}

export default function App() {
  // Localization state
  const [currentLang, setCurrentLang] = useState<Language>('ar'); // Default to Arabic matching screenshots
  const [roleMode, setRoleMode] = useState<'customer' | 'owner'>('customer');
  const [isOnline, setIsOnline] = useState<boolean>(true);

  // Server state
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    appName: "Nino - Virgin bar & dessert",
    ninoLogoEnabled: true,
    shopOpen: true,
    contactWhatsapp: "201152263135",
    locationNameEn: "9th district, Al Baraka Mall, Area 4, Cairo",
    locationNameAr: "الحي التاسع مول البركة بجوار مدرسة دونر الامريكية داخل مخبوزات النادي."
  });

  // Push Notifications state
  const [pushLogs, setPushLogs] = useState<PushNotification[]>([]);
  const [activePush, setActivePush] = useState<PushNotification | null>(null);

  // Secure Owner Authentication State
  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('isOwnerAuthenticated') === 'true';
  });
  const [typedEmail, setTypedEmail] = useState<string>('');
  const [typedPin, setTypedPin] = useState<string>('');
  const [loginErrorMsg, setLoginErrorMsg] = useState<string>('');

  const handleOwnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = typedEmail.trim().toLowerCase();
    const cleanPin = typedPin.trim();

    try {
      const response = await fetch('/api/owner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, pin: cleanPin })
      });
      if (response.ok) {
        setIsOwnerAuthenticated(true);
        setLoginErrorMsg('');
        sessionStorage.setItem('isOwnerAuthenticated', 'true');
      } else {
        const errorData = await response.json().catch(() => ({}));
        setLoginErrorMsg(errorData.error || (currentLang === 'en' ? translations.en.owner_login_error : translations.ar.owner_login_error));
      }
    } catch (err) {
      setLoginErrorMsg(currentLang === 'en' ? 'Server communication failure' : 'فشل الاتصال بالخادم');
    }
  };

  const handleOwnerLogout = () => {
    setIsOwnerAuthenticated(false);
    setTypedEmail('');
    setTypedPin('');
    setRoleMode('customer');
    sessionStorage.removeItem('isOwnerAuthenticated');
  };

  // Fetch all states initially
  const syncServerData = async () => {
    if (!isOnline) return;
    try {
      const menuRes = await fetch('/api/menu');
      if (menuRes.ok) {
        const menuData = await menuRes.json();
        setMenu(menuData);
        
        // Push notification checkout for low stocks
        const outOfStockItems = menuData.filter((i: MenuItem) => i.stock <= 5 && i.isAvailable);
        if (outOfStockItems.length > 0 && roleMode === 'owner') {
          triggerPushNotification({
            id: 'low_stock_' + Date.now(),
            type: 'inventory_alert',
            title: currentLang === 'en' ? '⚠️ Inventory Restock Warning' : '⚠️ تحذير نقص المخزون',
            body: currentLang === 'en' 
              ? `${outOfStockItems[0].name_en} is very low in stock (${outOfStockItems[0].stock} remaining)`
              : `الصنف ${outOfStockItems[0].name_ar} قارب على النفاد (${outOfStockItems[0].stock} متبقي)`,
            createdAt: new Date().toLocaleTimeString()
          });
        }
      }

      const ordersRes = await fetch('/api/orders');
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        
        // Push notification for owners if a new order lands
        if (orders.length > 0 && ordersData.length > orders.length) {
          const fresh = ordersData[0];
          triggerPushNotification({
            id: 'new_order_' + Date.now(),
            type: 'new_order',
            title: currentLang === 'en' ? '🔔 New Order Received!' : '🔔 تم استلام طلب جديد!',
            body: currentLang === 'en'
              ? `Order ${fresh.id} placed by ${fresh.customerName} for EGP ${fresh.totalAmount}`
              : `طلب جديد رقم ${fresh.id} من العميل ${fresh.customerName} بقيمة ${fresh.totalAmount} ج.م`,
            createdAt: new Date().toLocaleTimeString()
          });
        }
        setOrders(ordersData);
      }

      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSettings(settingsData);
      }
    } catch (e) {
      console.log("Offline query or backend server compilation pending...");
    }
  };

  // Poll for background server state changes
  useEffect(() => {
    syncServerData();
    const interval = setInterval(syncServerData, 6000);
    return () => clearInterval(interval);
  }, [isOnline, orders.length, roleMode]);

  const handleLanguageChange = (lang: Language) => {
    setCurrentLang(lang);
  };

  const onOrderPlaced = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);
    triggerPushNotification({
      id: 'cust_order_' + Date.now(),
      type: 'order_status',
      title: currentLang === 'en' ? '🎉 Order Placed Successfully!' : '🎉 تم تقديم الطلب بنجاح!',
      body: currentLang === 'en'
        ? `Nino Bar is approving your invoice ${newOrder.id}`
        : `يقوم فريق نينو بمراجعة وتأكيد طلبك رقم ${newOrder.id} الآن`,
      createdAt: new Date().toLocaleTimeString()
    });
  };

  const handleOrderStatusChanged = async (orderId: string, status: OrderStatus, paymentStatus?: 'paid' | 'pending') => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, paymentStatus })
      });
      if (res.ok) {
        const data = await res.json();
        
        // Notify Customer of their live status transition
        triggerPushNotification({
          id: 'status_mod_' + Date.now(),
          type: 'order_status',
          title: currentLang === 'en' ? '🚚 Delivery Status Updated!' : '🚚 تحديث حالة توصيل طلبك!',
          body: currentLang === 'en'
            ? `Order ${orderId} shifted to: ${status.replace(/_/g, ' ')}`
            : `طلبك رقم ${orderId} أصبح الآن: ${status === 'preparing' ? 'قيد التحضير بكل حب' : status === 'out_for_delivery' ? 'خارج مع المندوب للتوصيل' : 'تم التوصيل طازجاً'}`,
          createdAt: new Date().toLocaleTimeString()
        });

        syncServerData();
      }
    } catch (err) {
      console.log(err);
    }
  };

  // Push notification triggers
  const triggerPushNotification = (notif: PushNotification) => {
    setPushLogs(prev => [notif, ...prev].slice(0, 5)); // cap logs
    setActivePush(notif);
    
    // Auto-dismiss push toast banner after 5.5 seconds
    setTimeout(() => {
      setActivePush(curr => curr?.id === notif.id ? null : curr);
    }, 5500);
  };

  const textAlignment = currentLang === 'ar' ? 'rtl' : 'ltr';
  const t = translations[currentLang];

  return (
    <div 
      className="min-h-screen text-gray-100 flex flex-col justify-between py-6 px-4 md:px-8 select-none bg-zinc-950" 
      dir={textAlignment}
      style={{ contentVisibility: 'auto' }}
      id="applet_main_frame"
    >
      
      {/* GLOBAL PUSH NOTIFICATION BANNER */}
      <AnimatePresence>
        {activePush && (
          <motion.div
            initial={{ opacity: 0, y: -80, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: -40 }}
            className={`fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 rounded-2xl p-4 shadow-2xl border-2 flex items-start gap-3 backdrop-blur-md ${
              activePush.type === 'inventory_alert' 
                ? 'bg-red-950/90 border-red-500 text-red-200' 
                : activePush.type === 'new_order'
                  ? 'bg-amber-500/15 border-amber-500 text-white'
                  : 'bg-zinc-950/90 border-zinc-800 text-gray-200'
            }`}
            id="floating_push_popup"
          >
            <div className="p-1 bg-black/40 rounded-full text-white">
              <Bell size={18} className="animate-swing" />
            </div>
            <div className="flex-1 text-left rtl:text-right">
              <p className="text-xs font-black leading-tight">{activePush.title}</p>
              <p className="text-[10px] mt-1 text-gray-400 font-semibold">{activePush.body}</p>
              <span className="text-[8px] text-gray-600 block mt-1.5 font-mono">{activePush.createdAt}</span>
            </div>
            <button 
              onClick={() => setActivePush(null)} 
              className="text-gray-500 hover:text-white cursor-pointer"
            >
              <XIcon size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER BAR */}
      <header className="max-w-4xl w-full mx-auto flex flex-col gap-4 mb-6" id="app_header_bar">
        
        {/* Navigation role picker and language toggle */}
        <div className="flex items-center justify-between gap-2 bg-zinc-900/30 backdrop-blur-md p-2 rounded-2xl border border-zinc-900/80 shadow-lg" id="controls_bar">
          <div className="flex items-center gap-1.5" id="role_selectors">
            {/* Customer Switcher */}
            <button
              onClick={() => setRoleMode('customer')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all duration-300 ${
                roleMode === 'customer'
                  ? 'bg-zinc-950 text-white border border-zinc-800 shadow-md shadow-amber-500/5'
                  : 'text-gray-400 hover:text-white hover:bg-zinc-900/40'
              }`}
              id="switch_role_customer"
            >
              <User size={12} className="text-amber-500" />
              <span>{t.customer_view}</span>
            </button>

            {/* Owner Switcher */}
            <button
              onClick={() => setRoleMode('owner')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all duration-300 ${
                roleMode === 'owner'
                  ? 'bg-zinc-950 text-white border border-zinc-800 shadow-md shadow-amber-500/5'
                  : 'text-gray-400 hover:text-white hover:bg-zinc-900/40'
              }`}
              id="switch_role_owner"
            >
              <Settings size={12} className={isOwnerAuthenticated ? "text-green-400" : "text-amber-500"} />
              <span>{t.owner_dashboard} {isOwnerAuthenticated && "🔑"}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {roleMode === 'owner' && isOwnerAuthenticated && (
              <button
                onClick={handleOwnerLogout}
                className="px-2.5 py-1.5 bg-red-955/20 border border-red-900 text-red-400 text-[10px] uppercase font-bold rounded-lg cursor-pointer hover:bg-red-900/10 transition-colors"
                id="btn_secure_logout"
              >
                {t.owner_logout_btn}
              </button>
            )}
            <LanguageSelector currentLang={currentLang} onLanguageChange={handleLanguageChange} />
          </div>
        </div>

        {/* Brand center display with premium background glow */}
        <div className="flex flex-col items-center mt-4 relative select-none" id="brand_hero_center">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <Logo customLogoBase64={settings.customLogoBase64} size="lg" className="relative z-10 transition-transform duration-500 hover:scale-[1.03]" />
        </div>

        {/* Real-time offline testing toggler widget */}
        <OfflineSim 
          currentLang={currentLang} 
          onSyncCompleted={() => {
            syncServerData();
            triggerPushNotification({
              id: 'offline_sync_' + Date.now(),
              type: 'order_status',
              title: currentLang === 'en' ? '🔄 Offline Orders Synchronized!' : '🔄 تمت مزامنة الطلبات الأوفلاين!',
              body: currentLang === 'en' 
                ? 'Queue successfully processed and synced with Nino DB!'
                : 'تم نقل طلباتك المخزنة محلياً بنجاح إلى قاعدة البيانات الرسمية لنينو للتحضير الفوري!',
              createdAt: new Date().toLocaleTimeString()
            });
          }}
          isOnline={isOnline}
          setIsOnline={setIsOnline} 
        />
      </header>

      {/* CORE FRAMEWORK STAGES */}
      <main className="max-w-4xl w-full mx-auto flex-1 mb-8" id="core_presentation_stage">
        {roleMode === 'customer' ? (
          <CustomerView
            currentLang={currentLang}
            menu={menu}
            onOrderPlaced={onOrderPlaced}
            isOnline={isOnline}
            shopOpen={settings.shopOpen}
            contactWhatsapp={settings.contactWhatsapp}
            deliveryFee={settings.deliveryFee !== undefined ? settings.deliveryFee : 50}
          />
        ) : isOwnerAuthenticated ? (
          <OwnerDashboard
            currentLang={currentLang}
            menu={menu}
            orders={orders}
            settings={settings}
            onMenuUpdated={syncServerData}
            onSettingsUpdated={(updatedS) => setSettings(updatedS)}
            onOrderStatusChanged={handleOrderStatusChanged}
            isOnline={isOnline}
          />
        ) : (
          <div className="max-w-md mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl relative" id="owner_secure_login_gateway">
            <div className="text-center mb-6">
              <div className="mx-auto w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center text-amber-500 mb-3">
                <Store size={20} className="animate-pulse" />
              </div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">{t.owner_login_title}</h2>
              <p className="text-[10px] text-gray-400 mt-1">{t.owner_login_desc}</p>
            </div>

            <form onSubmit={handleOwnerLogin} className="flex flex-col gap-4">
              {loginErrorMsg && (
                <div className="bg-red-950/40 border border-red-900 text-red-200 text-[10px] font-semibold p-2.5 rounded-xl flex items-center gap-2" id="login_error_banner">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{loginErrorMsg}</span>
                </div>
              )}

              <div className="flex flex-col gap-1 text-left rtl:text-right">
                <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider font-sans">{t.owner_email}</label>
                <input
                  type="email"
                  value={typedEmail}
                  onChange={(e) => {
                    setTypedEmail(e.target.value);
                    setLoginErrorMsg('');
                  }}
                  placeholder="name@gmail.com"
                  required
                  className="w-full bg-black/60 border border-zinc-800 focus:border-amber-500/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-650 outline-none transition-colors"
                  id="owner_input_email"
                />
              </div>

              <div className="flex flex-col gap-1 text-left rtl:text-right">
                <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider font-sans">{t.owner_password}</label>
                <input
                  type="password"
                  value={typedPin}
                  onChange={(e) => {
                    setTypedPin(e.target.value);
                    setLoginErrorMsg('');
                  }}
                  placeholder="••••••••"
                  required
                  className="w-full bg-black/60 border border-zinc-800 focus:border-amber-500/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-650 outline-none transition-colors"
                  id="owner_input_pin"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-black text-xs uppercase rounded-xl shadow-lg shadow-amber-500/5 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                id="btn_authorize_submit"
              >
                <span>{t.owner_login_btn}</span>
              </button>
            </form>

            {/* Credentials box removed on client request to secure email and PIN details */}
          </div>
        )}
      </main>

      {/* FOOTER COORD INFO */}
      <footer className="max-w-4xl w-full mx-auto border-t border-zinc-900/60 pt-4 text-center" id="app_footer">
        <p className="text-[10px] text-gray-500 font-sans tracking-wide">
          © {new Date().getFullYear()} {settings.appName} · Cairo, Egypt. All rights reserved.
        </p>
        <p className="text-[8px] text-gray-600 font-mono mt-1">
          NINO COMFORT CUPS · SECURE MULTILINGUAL ORDER SYNC ENGINE ACTIVE
        </p>
      </footer>

    </div>
  );
}

function XIcon({ size }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
