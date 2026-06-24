/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MenuItem, Category, Order, OrderItem, Language } from '../types';
import { translations } from './LanguageSelector';
import Logo from './Logo';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  MapPin, 
  Phone, 
  User, 
  MessageSquare,
  Sparkles,
  Map,
  X,
  Compass,
  DollarSign,
  Coffee,
  CheckCircle,
  Truck,
  Flame,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CustomerViewProps {
  currentLang: Language;
  menu: MenuItem[];
  onOrderPlaced: (order: Order) => void;
  isOnline: boolean;
  shopOpen: boolean;
  contactWhatsapp: string;
  deliveryFee: number;
}

export default function CustomerView({ 
  currentLang, 
  menu, 
  onOrderPlaced, 
  isOnline, 
  shopOpen, 
  contactWhatsapp,
  deliveryFee
}: CustomerViewProps) {
  const t = translations[currentLang];
  
  // States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [showHowToInstall, setShowHowToInstall] = useState(false);

  useEffect(() => {
    // Detect if already installed / standalone
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true) {
      setIsAppInstalled(true);
    }

    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleInstalled = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const triggerNativeInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsAppInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowHowToInstall(true);
    }
    if ('vibrate' in navigator) {
      navigator.vibrate(40);
    }
  };

  const [selectedCategory, setSelectedCategory] = useState<Category>('fresh_juice');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<{ item: MenuItem; quantity: number }[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  // Logged-in Customer States
  const [loggedInUser, setLoggedInUser] = useState<any>(() => {
    const saved = localStorage.getItem('nino_customer_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [authForm, setAuthForm] = useState({
    fullName: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: ''
  });
  const [authError, setAuthError] = useState('');
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [pastOrders, setPastOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [activeCoupon, setActiveCoupon] = useState<any>(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccessMsg, setCouponSuccessMsg] = useState('');
  const [userReviewRating, setUserReviewRating] = useState(5);
  const [userReviewComment, setUserReviewComment] = useState('');
  const [reviewSubmitSuccess, setReviewSubmitSuccess] = useState(false);
  
  // Checkout Fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');

  // Synchronize customer profile with checkout variables
  useEffect(() => {
    if (loggedInUser) {
      setCustomerName(loggedInUser.fullName || '');
      setCustomerPhone(loggedInUser.phone || '');
      setDeliveryAddress(loggedInUser.address || '');
    }
  }, [loggedInUser]);

  // Load reviews on mount
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch('/api/reviews');
        if (res.ok) {
          const data = await res.json();
          setReviews(data);
        }
      } catch (e) {
        console.error("Error loading reviews:", e);
      }
    };
    fetchReviews();
  }, []);

  // Fetch client purchase history dynamically
  useEffect(() => {
    const fetchPastOrders = async () => {
      if (!loggedInUser) return;
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data: Order[] = await res.json();
          const matched = data.filter(o => 
            o.customerPhone === loggedInUser.phone || 
            (loggedInUser.email && o.customerName === loggedInUser.fullName)
          );
          setPastOrders(matched);
        }
      } catch (e) {
        console.error("Error loading history:", e);
      }
    };
    fetchPastOrders();
  }, [loggedInUser, showCheckout, showProfilePanel]);
  
  // Visa Fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [billingName, setBillingName] = useState('');
  
  // Transaction States
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  
  // Poll for live status of the active order
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);

  useEffect(() => {
    let intervalId: any;
    if (trackedOrder && trackedOrder.status !== 'delivered' && trackedOrder.status !== 'cancelled') {
      intervalId = setInterval(async () => {
        try {
          const res = await fetch('/api/orders');
          if (res.ok) {
            const data: Order[] = await res.json();
            const matching = data.find(o => o.id === trackedOrder.id);
            if (matching) {
              setTrackedOrder(matching);
            }
          }
        } catch (e) {
          console.log("Error status tracking poll:", e);
        }
      }, 5000);
    }
    return () => clearInterval(intervalId);
  }, [trackedOrder]);

  const categoriesList: { id: Category; label: string; icon: string }[] = [
    { id: 'fresh_juice', label: t.fresh_juice, icon: '🍹' },
    { id: 'ice_coffee', label: t.ice_coffee, icon: '☕❄️' },
    { id: 'hot_drinks', label: t.hot_drinks, icon: '🔥🍵' }
  ];

  const addToCartIndex = (item: MenuItem) => {
    if (item.stock <= 0 || !item.isAvailable) return;
    
    setCart(prev => {
      const idx = prev.findIndex(c => c.item.id === item.id);
      if (idx !== -1) {
        const currentQty = prev[idx].quantity;
        if (currentQty >= item.stock) return prev; // Limit to stock count
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: currentQty + 1 };
        return next;
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateCartQty = (itemId: string, diff: number) => {
    setCart(prev => {
      const idx = prev.findIndex(c => c.item.id === itemId);
      if (idx === -1) return prev;
      
      const target = prev[idx];
      const newQty = target.quantity + diff;
      
      if (newQty <= 0) {
        return prev.filter(c => c.item.id !== itemId);
      }
      
      if (newQty > target.item.stock) {
        return prev; // stock cap
      }
      
      const next = [...prev];
      next[idx] = { ...target, quantity: newQty };
      return next;
    });
  };

  const clearItemFromCart = (itemId: string) => {
    setCart(prev => prev.filter(c => c.item.id !== itemId));
  };

  const isDeliveryOrder = () => {
    if (!deliveryAddress || deliveryAddress.trim() === "") return false;
    const lower = deliveryAddress.trim().toLowerCase();
    if (lower.includes("walk-in") || lower.includes("استلام") || lower.includes("local") || lower.includes("store") || lower.includes("الفرع")) {
      return false;
    }
    return true;
  };

  const getDeliveryCharge = () => {
    if (activeCoupon && activeCoupon.type === 'free_delivery') return 0;
    return isDeliveryOrder() ? deliveryFee : 0;
  };

  const calcSubtotal = () => {
    return cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
  };

  const calcDiscount = () => {
    if (!activeCoupon) return 0;
    const subtotal = calcSubtotal();
    if (activeCoupon.type === 'percentage') {
      return Math.round(subtotal * (activeCoupon.value / 100));
    }
    if (activeCoupon.type === 'fixed') {
      return Math.min(activeCoupon.value, subtotal);
    }
    if (activeCoupon.type === 'buy1get1') {
      if (cart.length > 0) {
        const prices = cart.map(c => c.item.price);
        return Math.min(...prices);
      }
    }
    return 0;
  };

  const calcTotal = () => {
    const afterDiscount = calcSubtotal() - calcDiscount();
    return Math.max(0, afterDiscount) + getDeliveryCharge();
  };

  // Customer Account Submit Helpers
  const handleCustomerLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authForm.email.trim()) {
      setAuthError(currentLang === 'en' ? 'Please enter email address.' : 'الرجاء إدخال البريد الإلكتروني.');
      return;
    }
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authForm.email.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLoggedInUser(data.user);
        localStorage.setItem('nino_customer_user', JSON.stringify(data.user));
        setShowAuthModal(false);
        setAuthForm({ fullName: '', phone: '', whatsapp: '', email: '', address: '' });
      } else {
        setAuthError(data.error || (currentLang === 'en' ? 'User not found. Please register first.' : 'المستخدم غير مسجل، يرجى التسجيل أولاً.'));
      }
    } catch (err) {
      setAuthError(currentLang === 'en' ? 'Server communication error.' : 'فشل الاتصال بالخادم.');
    }
  };

  const handleCustomerRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authForm.fullName.trim() || !authForm.phone.trim() || !authForm.email.trim()) {
      setAuthError(currentLang === 'en' ? 'Please fill in all required fields.' : 'يرجى ملء الحقول الإجبارية.');
      return;
    }
    try {
      const res = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: authForm.fullName.trim(),
          phone: authForm.phone.trim(),
          whatsapp: authForm.whatsapp.trim() || authForm.phone.trim(),
          email: authForm.email.trim(),
          address: authForm.address.trim()
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLoggedInUser(data.user);
        localStorage.setItem('nino_customer_user', JSON.stringify(data.user));
        setShowAuthModal(false);
        setAuthForm({ fullName: '', phone: '', whatsapp: '', email: '', address: '' });
      } else {
        setAuthError(data.error || 'Registration failed.');
      }
    } catch (err) {
      setAuthError(currentLang === 'en' ? 'Server connection error.' : 'فشل التسجيل بالخادم.');
    }
  };

  const handleCustomerLogout = () => {
    setLoggedInUser(null);
    localStorage.removeItem('nino_customer_user');
    setPastOrders([]);
    setShowProfilePanel(false);
  };

  const handleToggleFavorite = async (productId: string) => {
    if (!loggedInUser) {
      setAuthMode('login');
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await fetch(`/api/users/${loggedInUser.id}/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
      if (res.ok) {
        const data = await res.json();
        const updatedUser = { ...loggedInUser, favoriteProducts: data.favorites };
        setLoggedInUser(updatedUser);
        localStorage.setItem('nino_customer_user', JSON.stringify(updatedUser));
      }
    } catch (e) {
      console.error("Error toggling favorite item", e);
    }
  };

  const handleApplyCoupon = async () => {
    setCouponError('');
    setCouponSuccessMsg('');
    if (!couponCodeInput.trim()) return;

    try {
      const res = await fetch('/api/coupons');
      if (res.ok) {
        const coupons: any[] = await res.json();
        const code = couponCodeInput.trim().toUpperCase();
        const found = coupons.find(c => c.code === code && c.isActive);
        if (found) {
          const subtotal = calcSubtotal();
          if (subtotal < found.minOrderAmount) {
            setCouponError(currentLang === 'en' 
              ? `Minimum order amount for this coupon is ${found.minOrderAmount} EGP` 
              : `الحد الأدنى لتطبيق الكود هو ${found.minOrderAmount} ج.م`
            );
            return;
          }
          setActiveCoupon(found);
          setCouponSuccessMsg(currentLang === 'en' ? 'Promo coupon applied successfully!' : 'تم تطبيق كود الخصم بنجاح!');
        } else {
          setCouponError(currentLang === 'en' ? 'Invalid or expired promo code.' : 'كود الخصم غير صحيح أو منتهي.');
        }
      }
    } catch (e) {
      setCouponError('Error validating coupon.');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitSuccess(false);
    if (!userReviewComment.trim()) return;

    const reviewerName = loggedInUser ? loggedInUser.fullName : "Guest Nino Lover";
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: reviewerName,
          rating: userReviewRating,
          comment: userReviewComment
        })
      });
      if (res.ok) {
        const data = await res.json();
        setReviews(prev => [data.review, ...prev]);
        setUserReviewComment('');
        setReviewSubmitSuccess(true);
        setTimeout(() => setReviewSubmitSuccess(false), 3500);
      }
    } catch (e) {
      console.error("Error writing review", e);
    }
  };

  const getCustomerWhatsAppURI = (order: Order) => {
    const shopWhatsapp = contactWhatsapp || "201152263135";
    const dFee = order.deliveryFee || 0;
    const subTotal = order.totalAmount - dFee;
    
    let itemsRaw = order.items.map(i => {
      const name = currentLang === 'en' ? i.name_en : i.name_ar;
      return `• ${i.quantity}x ${name} (${i.price * i.quantity} ج.م)`;
    }).join('\n');

    let textStr = "";
    if (currentLang === 'ar') {
      textStr = `مرحباً نينو! 🧁☕\nلقد قمت بطلب أوردر جديد رقم #${order.id}\n\n📋 تفاصيل طلبك:\n${itemsRaw}\n\n-------------------------\n💵 الحساب:\n- الإجمالي الفرعي: ${subTotal} ج.م\n- خدمة التوصيل: ${dFee} ج.م\n- الحساب الإجمالي مع التوصيل: ${order.totalAmount} ج.م\n\n👤 بيانات العميل:\n- الاسم: ${order.customerName}\n- الهاتف: ${order.customerPhone}\n- العنوان: ${order.deliveryAddress}\n\nيرجى تأكيد وتوصيل الطلب في أسرع وقت. شكراً لكم! ✨`;
    } else {
      textStr = `Hello Nino! 🧁☕\nI want to place my order #${order.id}\n\n📋 Order Details:\n${itemsRaw}\n\n-------------------------\n💵 Billing:\n- Subtotal: ${subTotal} EGP\n- Delivery Fee: ${dFee} EGP\n- Grand Total (Total with delivery): ${order.totalAmount} EGP\n\n👤 Customer Details:\n- Name: ${order.customerName}\n- Phone: ${order.customerPhone}\n- Delivery Address: ${order.deliveryAddress}\n\nLooking forward to your quick confirmation. Thanks! ✨`;
    }

    return `https://wa.me/${shopWhatsapp}?text=${encodeURIComponent(textStr)}`;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert(currentLang === 'en' ? "Please complete Name and Phone." : "يرجى تعبئة الاسم ورقم الهاتف.");
      return;
    }

    const isDelivery = isDeliveryOrder();
    const deliveryTypeSelected: 'delivery' | 'pickup' = isDelivery ? 'delivery' : 'pickup';

    const payload = {
      items: cart.map(c => ({
        menuItemId: c.item.id,
        quantity: c.quantity,
        name_en: c.item.name_en,
        name_ar: c.item.name_ar,
        price: c.item.price
      })),
      customerName,
      customerPhone,
      deliveryAddress: deliveryAddress.trim() || "Walk-In Store Cupboard",
      paymentMethod,
      paymentStatus: paymentMethod === 'card' ? 'paid' : 'pending',
      notes,
      deliveryType: deliveryTypeSelected
    };

    if (!isOnline) {
      // Offline mode caching! store in localStorage
      try {
        const cachedStr = localStorage.getItem('nino_offline_orders') || '[]';
        const cachedList = JSON.parse(cachedStr);
        const mockOfflineId = 'NINO-OFFLINE-' + Math.floor(1000 + Math.random() * 9000);
        
        const offlineOrderModel: Order = {
          id: mockOfflineId,
          items: cart.map(c => ({
            menuItemId: c.item.id,
            name_en: c.item.name_en,
            name_ar: c.item.name_ar,
            price: c.item.price,
            quantity: c.quantity
          })),
          status: 'pending',
          totalAmount: calcTotal(),
          customerName,
          customerPhone,
          deliveryAddress: deliveryAddress || "Offline Queued Delivery",
          paymentMethod,
          paymentStatus: 'pending',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          notes: notes + ' [OFFLINE QUEUED]',
          syncedOffline: true,
          deliveryType: deliveryTypeSelected
        };

        cachedList.push(offlineOrderModel);
        localStorage.setItem('nino_offline_orders', JSON.stringify(cachedList));
        
        // Optimistic UI update
        alert(currentLang === 'en' 
          ? "Offline Mode active! Order saved locally. It will auto-send when internet connects." 
          : "وضع غير متصل بالإنترنت نشط! تم حفظ طلبك محلياً بشكل مؤمن، وسيتم إرساله فور عودة الاتصال."
        );
        
        // Reset state
        setCart([]);
        setShowCheckout(false);
        setPlacedOrder(offlineOrderModel);
        setTrackedOrder(offlineOrderModel);
      } catch (err) {
        console.error("Local storage error:", err);
      }
      return;
    }

    // ONLINE ORDER LOGS FLOW
    if (paymentMethod === 'card') {
      // Authorize Credit Card simulation first
      setIsProcessingPayment(true);
      setPaymentError('');
      
      try {
        const payRes = await fetch('/api/payment-gate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: calcTotal(),
            cardNumber,
            cardExpiry,
            cardCvv,
            billingName
          })
        });

        const payData = await payRes.json();
        if (!payRes.ok || !payData.success) {
          throw new Error(payData.error || t.paymentFailed);
        }

        setPaymentSuccess(true);
      } catch (err: any) {
        setPaymentError(err.message || "Simulated Bank Decrypt Failed. Try Cash Instead.");
        setIsProcessingPayment(false);
        return;
      } finally {
        setIsProcessingPayment(false);
      }
    }

    // Post order to custom express backend database
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onOrderPlaced(data.order);
        setPlacedOrder(data.order);
        setTrackedOrder(data.order);
        setCart([]); // reset cart
        setShowCheckout(false);
      } else {
        alert(data.error || "Order submission error");
      }
    } catch (err: any) {
      alert("Network server communication failed. Try offline synchronization.");
    }
  };

  const currentCategoryMenu = searchQuery.trim() !== ""
    ? menu.filter(item => 
        item.name_en.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.name_ar.includes(searchQuery) ||
        (item.description_en && item.description_en.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.description_ar && item.description_ar.includes(searchQuery))
      )
    : menu.filter(item => item.category === selectedCategory);

  return (
    <div className="flex flex-col gap-8" id="customer_main_workspace">
      
      {/* Premium Install Android App Banner */}
      {!isAppInstalled && (
        <div 
          className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-90 w-full rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl relative overflow-hidden group border-zinc-800"
          id="pwa_android_install_banner"
        >
          {/* Subtle light accent glow */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all"></div>
          
          <div className="flex items-center gap-4 z-10 w-full md:w-auto">
            {/* Round launcher logo preview */}
            <div className="h-12 w-12 rounded-2xl bg-black border border-zinc-800 p-2 flex-shrink-0 flex items-center justify-center shadow-inner relative">
              <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-black text-[8px] font-black px-1.5 py-0.5 rounded-full border border-black animate-pulse">PWA</span>
              <Logo size="sm" className="scale-75" />
            </div>
            
            <div className="text-left rtl:text-right flex-1 select-none">
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <span>{currentLang === 'en' ? 'Nino Android & Mobile App' : 'تطبيق نينو للأندرويد والهواتف'}</span>
                {!deferredPrompt && (
                  <span className="text-[9px] lowercase font-normal px-2 py-0.5 rounded-full bg-zinc-800 text-amber-500/80 border border-zinc-900">
                    {currentLang === 'en' ? 'install now' : 'تنزيل فوري'}
                  </span>
                )}
              </h3>
              <p className="text-[10px] text-gray-400 mt-1">
                {currentLang === 'en' 
                  ? 'Add Nino to your phone home screen for offline access and rapid drinks order!'
                  : 'أضف تطبيق نينو لشاشة هاتفك لطلب أسرع وتصفح القائمة بدون إنترنت!'
                }
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 z-10 w-full md:w-auto justify-end">
            <button
              onClick={() => setShowHowToInstall(true)}
              className="px-3.5 py-2 hover:bg-zinc-800 text-gray-300 rounded-xl text-[10px] font-bold uppercase cursor-pointer transition-colors border border-zinc-800"
              id="btn_how_to_install"
            >
              {currentLang === 'en' ? 'How to Install' : 'طريقة التنزيل'}
            </button>

            <button
              onClick={triggerNativeInstall}
              className="px-4.5 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black rounded-xl text-[10px] font-black uppercase flex items-center gap-1.5 shadow-lg shadow-amber-500/10 cursor-pointer transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              id="btn_install_android_now"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="animate-bounce"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>{currentLang === 'en' ? 'Install' : 'تثبيت'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Elegant How to Install Modal Box */}
      {showHowToInstall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" id="install_modal_overlay">
          <div 
            className="w-full max-w-md bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200"
            id="install_modal_card"
          >
            {/* Header */}
            <div className="p-5 border-b border-zinc-900 flex justify-between items-center bg-gradient-to-r from-zinc-950 to-zinc-900">
              <div className="text-left rtl:text-right">
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">
                  {currentLang === 'en' ? 'Install Nino App on Android' : 'تثبيت تطبيق نينو على الهواتف'}
                </h4>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {currentLang === 'en' ? 'Complete these easy steps to pin the app as APK icon' : 'خطوات بسيطة لتثبيت التطبيق كأيقونة على هاتفك'}
                </p>
              </div>
              <button 
                onClick={() => setShowHowToInstall(false)}
                className="h-7 w-7 rounded-full bg-zinc-900 hover:bg-zinc-800 text-gray-400 flex items-center justify-center cursor-pointer text-xs focus:outline-none"
              >✕</button>
            </div>

            {/* Steps Container */}
            <div className="p-6 flex flex-col gap-5 text-left rtl:text-right text-xs">
              
              {/* Android Guide */}
              <div className="flex flex-col gap-3.5">
                <div className="pb-1 border-b border-zinc-900">
                  <span className="text-[11px] font-extrabold text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
                    🤖 {currentLang === 'en' ? 'Android (Google Chrome / Samsung)' : 'هواتف الأندرويد (متصفح كروم / سامسونج)'}
                  </span>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-mono font-bold flex items-center justify-center text-[10px] flex-shrink-0">1</div>
                  <div className="flex-1 text-gray-300 leading-relaxed">
                    {currentLang === 'en' 
                      ? 'Tap the three dots (⋮) in Chrome\'s top-right corner.'
                      : 'اضغط على زر القائمة (ثلاث نقاط رأسيّة ⋮) أعلى يمين متصفح جوجل كروم.'
                    }
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-mono font-bold flex items-center justify-center text-[10px] flex-shrink-0">2</div>
                  <div className="flex-1 text-gray-300 leading-relaxed">
                    {currentLang === 'en' 
                      ? 'Select "Add to Home screen" or "Install app".'
                      : 'اختر خيار "تثبيت التطبيق" أو "الإضافة للشاشة الرئيسية".'
                    }
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-mono font-bold flex items-center justify-center text-[10px] flex-shrink-0">3</div>
                  <div className="flex-1 text-gray-300 leading-relaxed">
                    {currentLang === 'en' 
                      ? 'Confirm by clicking "Add" or "Install" to place Nino icon on your home launcher.'
                      : 'أكد خيار التنزيل. سيظهر تطبيق نينو فوراً كأيقونة بجودة ممتازة على شاشتك!'
                    }
                  </div>
                </div>
              </div>

              {/* iOS Alternative */}
              <div className="flex flex-col gap-3.5 mt-2 pt-4 border-t border-zinc-900">
                <div className="pb-1 border-b border-zinc-900">
                  <span className="text-[11px] font-extrabold text-amber-100 uppercase tracking-widest flex items-center gap-1.5 text-zinc-300">
                    🍏 {currentLang === 'en' ? 'iOS iPhones (Apple Safari)' : 'أجهزة الآيفون (متصفح Safari)'}
                  </span>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-800 font-mono font-bold flex items-center justify-center text-[10px] flex-shrink-0">1</div>
                  <div className="flex-1 text-gray-300 leading-relaxed">
                    {currentLang === 'en' 
                      ? 'Tap the Share icon (square button with an arrow pointing up 📤) at Safari Toolbar.'
                      : 'اضغط على زر المشاركة (📤) الموجود في أسفل متصفح سفاري.'
                    }
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-800 font-mono font-bold flex items-center justify-center text-[10px] flex-shrink-0">2</div>
                  <div className="flex-1 text-gray-300 leading-relaxed">
                    {currentLang === 'en' 
                      ? 'Scroll down Safari shares and tap "Add to Home Screen".'
                      : 'مرر للأسفل واختر "إضافة إلى الشاشة الرئيسية".'
                    }
                  </div>
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="p-4 bg-zinc-950 border-t border-zinc-900 flex justify-end">
              <button 
                onClick={() => setShowHowToInstall(false)}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-black uppercase rounded-xl tracking-wider cursor-pointer font-sans"
              >
                {currentLang === 'en' ? 'Got It' : 'فهمت'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Personalized Customer Account Portal Bar */}
      <div 
        className="w-full bg-zinc-950/90 border border-zinc-900 rounded-[2rem] p-4.5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl backdrop-blur-md"
        id="customer_account_portal_bar"
      >
        {loggedInUser ? (
          <div className="flex items-center gap-3 w-full sm:w-auto text-left rtl:text-right">
            <div className="h-10 w-10 rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary font-black shadow-md text-sm">
              {loggedInUser.fullName[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-black text-white">{loggedInUser.fullName}</span>
                <span className="text-[8px] uppercase font-black tracking-widest bg-brand-primary/10 text-brand-primary px-2.5 py-0.5 rounded-full border border-brand-primary/20">
                  {loggedInUser.segment === 'vip' ? (currentLang === 'en' ? '🌟 VIP' : '🌟 عميل مميز') : (currentLang === 'en' ? '🌟 Member' : '🌟 عضو')}
                </span>
              </div>
              <p className="text-[10px] text-gray-500 mt-0.5">{loggedInUser.email}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 w-full sm:w-auto text-left rtl:text-right select-none">
            <div className="h-10 w-10 rounded-2xl bg-zinc-900/50 border border-zinc-900 flex items-center justify-center text-zinc-400">
              <User size={15} />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-white">
                {currentLang === 'en' ? 'Connect Your Account' : 'اربط حسابك الآن'}
              </h4>
              <p className="text-[10px] text-gray-500 mt-0.5">
                {currentLang === 'en' ? 'Save favorites, track history, and earn discount codes' : 'احفظ المفضلة، تتبع طلباتك، واحصل على أكواد خصم حصرية'}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          {loggedInUser ? (
            <>
              <button
                onClick={() => setShowProfilePanel(true)}
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-gray-200 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer border border-zinc-850 transition-colors"
                id="btn_view_profile_panel"
              >
                {currentLang === 'en' ? 'My Dashboard' : 'لوحة حسابي'}
              </button>
              <button
                onClick={handleCustomerLogout}
                className="px-4 py-2 hover:bg-zinc-900 text-rose-500 rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors border border-transparent hover:border-zinc-855"
                id="btn_customer_logout"
              >
                {currentLang === 'en' ? 'Sign Out' : 'خروج'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                  setAuthError('');
                }}
                className="px-4 py-2.5 bg-zinc-900/40 hover:bg-zinc-850 text-white rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors border border-zinc-900"
                id="btn_customer_sign_in"
              >
                {currentLang === 'en' ? 'Sign In' : 'تسجيل دخول'}
              </button>
              <button
                onClick={() => {
                  setAuthMode('register');
                  setShowAuthModal(true);
                  setAuthError('');
                }}
                className="px-4 py-2.5 bg-brand-primary text-black rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all hover:brightness-110 active:scale-95 shadow-lg shadow-brand-primary/15"
                id="btn_customer_register"
              >
                {currentLang === 'en' ? 'Create Account' : 'إنشاء حساب جديد'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Dynamic Slogans Banner */}
      <div 
        className="relative bg-gradient-to-br from-zinc-900/90 via-zinc-950/80 to-black border border-zinc-850/80 rounded-[2rem] p-8 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-6 backdrop-blur-md"
        id="slogan_banner_strip"
      >
        <div className="z-10 text-center md:text-left rtl:md:text-right flex-1 select-none">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3.5">
            <span className={`text-[10px] uppercase tracking-widest font-extrabold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition-all outline-none ${
              shopOpen 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${shopOpen ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'}`}></span>
              {shopOpen ? (currentLang === 'en' ? 'FRESH AND OPEN NOW' : 'نرحب بطلباتكم الآن') : (currentLang === 'en' ? 'CLOSED' : 'البار مغلق الآن')}
            </span>
          </div>
          <h2 className="text-2xl md:text-3.5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-100 to-amber-200 tracking-tight leading-snug">
            {t.tagline}
          </h2>
          <p className="text-xs text-gray-400 mt-3.5 flex items-center justify-center md:justify-start gap-1.5 font-medium">
            <MapPin size={13} className="text-amber-500 animate-bounce" />
            <span>{currentLang === 'en' ? settingsStoreEn() : settingsStoreAr()}</span>
          </p>
        </div>

        {/* WhatsApp & Call Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 z-10" id="quick_links_strip">
          <a
            href={`https://wa.me/${contactWhatsapp}?text=Hello%20Nino!%20I%20want%20to%20order%20some%20drinks`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 bg-zinc-950 hover:bg-emerald-650 text-emerald-400 hover:text-white border border-emerald-500/30 hover:border-emerald-500 rounded-2xl text-xs font-black flex items-center gap-2 transition-all duration-300 shadow-xl"
            id="whatsapp_anchor_link"
          >
            <Sparkles size={13} className="animate-pulse" />
            <span>{t.whatsapp}</span>
          </a>
          <a
            href="tel:01152263135"
            className="px-5 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black rounded-2xl text-xs font-black flex items-center gap-2 transition-all duration-300 shadow-2xl shadow-amber-500/10"
            id="phone_anchor_link"
          >
            <Phone size={13} />
            <span>{t.phone}</span>
          </a>
        </div>
        
        {/* Subtle decorative background vector circles */}
        <div className="absolute -right-16 -bottom-16 w-52 h-52 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -left-16 -top-16 w-52 h-52 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* TRACKED LIVE ORDER IF ACTIVE */}
      {trackedOrder && (
        <motion.div 
          initial={{ opacity: 0, y: -25 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 backdrop-blur-xl border border-amber-500/30 rounded-[2rem] p-6 shadow-2xl relative overflow-hidden"
          id="active_order_tracker"
        >
          {/* Top subtle amber light streak */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"></div>

          <button 
            onClick={() => setTrackedOrder(null)} 
            className="absolute top-5 right-5 text-gray-500 hover:text-amber-500 cursor-pointer p-1.5 hover:bg-zinc-950/60 rounded-full transition-colors"
            id="btn_dismiss_tracker"
            title="Dismiss Tracking Visuals"
          >
            <X size={16} />
          </button>

          <div className="flex items-center gap-2 mb-4">
            <span className="p-1 px-3 text-[10px] font-mono font-black bg-amber-500/10 text-amber-500 border border-amber-500/15 rounded-full">
              {t.orderIdText} #{trackedOrder.id}
            </span>
            {trackedOrder.syncedOffline && (
              <span className="p-1 px-3 text-[9px] font-black bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full">
                OFFLINE SAVED
              </span>
            )}
          </div>

          <h3 className="text-base font-extrabold text-white mb-6 flex items-center gap-2">
            <Compass className="animate-spin text-amber-500" size={16} />
            <span>{t.trackingProgress}</span>
          </h3>

          {/* Visual Tracking Progress Bar Line */}
          <div className="grid grid-cols-4 gap-2 relative mt-2 mb-6" id="progress_step_bar">
            {/* Background Line Connector */}
            <div className="absolute top-4 left-[12.5%] right-[12.5%] h-1 bg-zinc-800 pointer-events-none">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-1000"
                style={{ 
                  width: trackedOrder.status === 'pending' ? '0%' : 
                         trackedOrder.status === 'preparing' ? '33.3%' : 
                         trackedOrder.status === 'out_for_delivery' ? '66.6%' : '100%' 
                }}
              ></div>
            </div>

            {/* Stepper Node 1 */}
            <div className="flex flex-col items-center text-center z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                ['pending', 'preparing', 'out_for_delivery', 'delivered'].includes(trackedOrder.status)
                  ? 'bg-amber-500 text-black font-extrabold'
                  : 'bg-zinc-800 text-gray-500'
              }`}>
                <ClockIcon size={14} />
              </div>
              <span className="text-[10px] mt-1 font-bold text-white block truncate w-full">{t.statusPending}</span>
            </div>

            {/* Stepper Node 2 */}
            <div className="flex flex-col items-center text-center z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                ['preparing', 'out_for_delivery', 'delivered'].includes(trackedOrder.status)
                  ? 'bg-yellow-400 text-black font-extrabold shadow-md'
                  : 'bg-zinc-800 text-gray-500'
              }`}>
                <Coffee size={14} className={trackedOrder.status === 'preparing' ? 'animate-bounce' : ''} />
              </div>
              <span className="text-[10px] mt-1 font-bold text-white block truncate w-full">{t.statusPreparing}</span>
            </div>

            {/* Stepper Node 3 */}
            <div className="flex flex-col items-center text-center z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                ['out_for_delivery', 'delivered'].includes(trackedOrder.status)
                  ? 'bg-amber-500 text-black font-extrabold shadow-md'
                  : 'bg-zinc-800 text-gray-500'
              }`}>
                <Truck size={14} className={trackedOrder.status === 'out_for_delivery' ? 'animate-pulse' : ''} />
              </div>
              <span className="text-[10px] mt-1 font-bold text-white block truncate w-full">{t.statusOutForDelivery}</span>
            </div>

            {/* Stepper Node 4 */}
            <div className="flex flex-col items-center text-center z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                trackedOrder.status === 'delivered'
                  ? 'bg-green-500 text-white font-extrabold'
                  : 'bg-zinc-800 text-gray-500'
              }`}>
                <CheckCircle size={14} />
              </div>
              <span className="text-[10px] mt-1 font-bold text-white block truncate w-full">{t.statusDelivered}</span>
            </div>
          </div>

          {/* Cancel status handler */}
          {trackedOrder.status === 'cancelled' && (
            <div className="bg-red-950/40 text-red-400 rounded-xl p-3 text-xs font-semibold mb-3 border border-red-900 text-center" id="cancelled_notif">
              ⚠️ {t.statusCancelled} - (Refunded if authorized by card)
            </div>
          )}

          {/* Mock driver location / Map simulation */}
          {trackedOrder.status === 'out_for_delivery' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-4 flex items-center justify-between gap-3">
              <div className="text-left rtl:text-right">
                <p className="text-xs text-white font-bold flex items-center gap-1">
                  <MapPin size={11} className="text-amber-500" />
                  <span>Courier Nino-Bike #4 is close!</span>
                </p>
                <p className="text-[10px] text-gray-400 mt-1">
                  Est. delivery remaining: <span className="text-amber-500 font-bold">5-9 mins</span>
                </p>
              </div>
              <div className="h-10 w-24 bg-amber-500/10 border border-amber-500/20 rounded-md flex items-center justify-center text-[10px] font-extrabold text-amber-500 select-none uppercase tracking-widest animate-pulse">
                Map Live GPS
              </div>
            </div>
          )}

          {/* Quick Invoice Receipt List */}
          <div className="bg-zinc-900/50 rounded-xl p-4.5 border border-zinc-800/60 flex flex-col gap-3">
            <div className="max-h-28 overflow-y-auto pr-1">
              {trackedOrder.items.map((i, idx) => (
                <div key={idx} className="flex justify-between text-xs py-1 text-gray-300">
                  <span>{i.quantity}x {currentLang === 'en' ? i.name_en : i.name_ar}</span>
                  <span className="font-mono">{i.price * i.quantity} EGP</span>
                </div>
              ))}
            </div>
            
            {/* Detailed totals breakdown */}
            <div className="border-t border-zinc-800 pt-3 flex flex-col gap-2 text-xs text-gray-400">
              <div className="flex justify-between">
                <span>{currentLang === 'en' ? 'Subtotal' : 'الإجمالي الفرعي'}</span>
                <span className="font-mono text-zinc-300">{(trackedOrder.totalAmount - (trackedOrder.deliveryFee || 0))} EGP</span>
              </div>
              <div className="flex justify-between">
                <span>{currentLang === 'en' ? 'Delivery Fee' : 'خدمة التوصيل'}</span>
                {trackedOrder.deliveryFee ? (
                  <span className="font-mono text-amber-500">+ {trackedOrder.deliveryFee} EGP</span>
                ) : (
                  <span className="text-gray-500 text-[10px] uppercase font-bold">
                    {currentLang === 'en' ? 'Free (Pickup)' : 'استلام من الفرع (مجاني)'}
                  </span>
                )}
              </div>
              <div className="flex justify-between text-white font-extrabold text-sm pt-2.5 border-t border-zinc-800/40">
                <span>{currentLang === 'en' ? 'Total (with delivery)' : 'المبلع الإجمالي مع التوصيل'}</span>
                <span className="text-amber-500 font-mono text-base font-black">{trackedOrder.totalAmount} EGP</span>
              </div>
            </div>

            {/* Whatsapp confirm button */}
            <a
              href={getCustomerWhatsAppURI(trackedOrder)}
              target="_blank"
              rel="noreferrer"
              className="mt-2 w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wide rounded-xl shadow-lg shadow-emerald-600/10 flex items-center justify-center gap-2 transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              id="btn_whatsapp_order_confirmation_client"
            >
              <MessageSquare size={13} fill="currentColor" />
              <span>{currentLang === 'en' ? 'Send Invoice to WhatsApp' : 'إرسال الفاتورة عبر الواتساب لتأكيد طلبك'}</span>
            </a>
          </div>
        </motion.div>
      )}

      {/* DRINKS AND DESSERTS GALLERY SECTION */}
      <div className="flex flex-col gap-6" id="gallery_explorer">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
          <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span className="w-1.5 h-6 bg-gradient-to-b from-amber-400 to-yellow-650 rounded-full"></span>
            <span>{t.menu}</span>
          </h3>
          <span className="text-[10px] font-mono uppercase bg-zinc-950 px-2.5 py-1 text-amber-500/80 rounded-md border border-zinc-900">
            {currentCategoryMenu.length} {currentLang === 'en' ? 'Crafts' : 'من الأصناف'}
          </span>
        </div>

        {/* Real-time search bar */}
        <div className="w-full bg-zinc-950/40 p-1.5 border border-zinc-900 rounded-2xl flex items-center gap-2" id="live_search_bar_wrapper">
          <span className="pl-3 text-zinc-500 text-xs">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={currentLang === 'en' ? 'Search drinks & desserts (e.g. Latte, Espresso, Mango juice...)' : 'ابحث عن مشروب أو حلوى (مثال: لاتيه، كورتادو، عصير مانجو...)'}
            className="flex-1 px-2 py-2 bg-transparent text-xs text-white focus:outline-none placeholder-zinc-600 font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="px-3 py-2 text-[10px] uppercase font-bold text-rose-500 hover:text-rose-450 cursor-pointer"
            >
              {currentLang === 'en' ? 'Clear' : 'مسح'}
            </button>
          )}
        </div>

        {/* Categories Tab Scroll */}
        <div className="flex overflow-x-auto pb-3 gap-3.5 scrollbar-none" id="categories_tab_bar">
          {categoriesList.map(cat => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-5 py-3 rounded-2xl text-xs font-extrabold flex items-center gap-2.5 whitespace-nowrap cursor-pointer transition-all duration-300 transform active:scale-95 border ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black border-amber-500 shadow-xl shadow-amber-500/10 font-black'
                    : 'bg-zinc-950/40 text-gray-400 border-zinc-900 hover:border-zinc-850 hover:text-white hover:bg-zinc-900/30'
                }`}
                id={`tab_cat_${cat.id}`}
              >
                <span className={`text-sm transition-transform ${isSelected ? 'scale-110' : 'group-hover:scale-105'}`}>{cat.icon}</span>
                <span className="tracking-wide uppercase text-[10px] sm:text-xs">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="menu_items_display_grid">
          <AnimatePresence mode="popLayout">
            {currentCategoryMenu.map(item => {
              const inStock = item.stock > 0;
              const isLow = item.stock <= 5 && item.stock > 0;
              const isSelectedInCart = cart.find(c => c.item.id === item.id)?.quantity || 0;
              
              if (!item.isAvailable) return null;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-zinc-900/30 backdrop-blur-md border border-zinc-900/80 hover:border-amber-500/30 rounded-3xl p-5 flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 group shadow-lg hover:shadow-2xl hover:shadow-amber-500/5 relative overflow-hidden"
                  id={`item_card_${item.id}`}
                >
                  {/* Floating favorite bookmark heart */}
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(item.id)}
                    className={`absolute top-3 left-3 z-10 p-1.5 rounded-full backdrop-blur-md border cursor-pointer transition-all hover:scale-110 active:scale-90 ${
                      loggedInUser?.favoriteProducts?.includes(item.id)
                        ? 'bg-rose-500/20 border-rose-500/45 text-rose-500'
                        : 'bg-black/50 border-zinc-800/60 text-zinc-400 hover:text-white'
                    }`}
                    title={currentLang === 'en' ? "Bookmark item" : "أضف للمفضلة"}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill={loggedInUser?.favoriteProducts?.includes(item.id) ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="3"
                    >
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>

                  {/* Stock level indicators */}
                  {isLow && (
                    <span className="absolute top-3 right-3 bg-red-950/70 border border-red-900/60 text-[9px] px-2.5 py-0.5 rounded-full text-red-400 font-extrabold z-10 animate-pulse flex items-center gap-0.5">
                      <Flame size={10} />
                      {t.lowStock} ({item.stock})
                    </span>
                  )}
                  {!inStock && (
                    <span className="absolute top-3 right-3 bg-zinc-900/90 border border-zinc-800 text-[9px] px-2.5 py-0.5 rounded-full text-gray-400 font-black z-10">
                      {t.outOfStock}
                    </span>
                  )}

                  <div className="flex flex-col gap-2">
                    {/* Item Image holder (if base64 is set, otherwise rendering stylized category layout vector) */}
                    {item.image ? (
                      <div className="w-full h-36 rounded-xl overflow-hidden border border-zinc-900 mb-2 relative">
                        <img 
                          src={item.image} 
                          alt={item.name_en} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-12 bg-zinc-950/80 rounded-xl mb-1 flex items-center justify-center text-xl select-none group-hover:bg-amber-500/5 transition-colors border border-dashed border-zinc-900">
                        {selectedCategory === 'fresh_juice' ? '🍹' :
                         selectedCategory === 'ice_coffee' ? '☕' :
                         selectedCategory === 'hot_drinks' ? '🧉' : '🍰'}
                      </div>
                    )}

                    <div className="text-left rtl:text-right">
                      {/* Name Arabic & English */}
                      <p className="text-sm font-extrabold text-white group-hover:text-amber-500 transition-colors">
                        {currentLang === 'en' ? item.name_en : item.name_ar}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-0.5 font-sans font-medium line-clamp-2">
                        {currentLang === 'en' ? item.description_en : item.description_ar}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-900/40">
                    <div className="flex flex-col text-left rtl:text-right">
                      <span className="text-[9px] font-black uppercase text-gray-500">{t.price}</span>
                      <span className="text-sm font-black text-amber-500 font-mono leading-none">
                        {item.price} <span className="text-[10px] font-sans">EGP</span>
                      </span>
                    </div>

                    {/* Cart operations */}
                    {inStock ? (
                      isSelectedInCart > 0 ? (
                        <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-lg p-1">
                          <button
                            onClick={() => updateCartQty(item.id, -1)}
                            className="p-1 text-gray-400 hover:text-red-400 cursor-pointer"
                            title="Decrement count"
                          >
                            <Minus size={11} strokeWidth={3} />
                          </button>
                          <span className="text-xs font-mono font-bold text-amber-500 px-1">{isSelectedInCart}</span>
                          <button
                            onClick={() => updateCartQty(item.id, 1)}
                            disabled={isSelectedInCart >= item.stock}
                            className={`p-1 ${isSelectedInCart >= item.stock ? 'text-gray-700 cursor-not-allowed' : 'text-gray-400 hover:text-green-400 cursor-pointer'}`}
                            title="Increment count"
                          >
                            <Plus size={11} strokeWidth={3} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCartIndex(item)}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-black text-[11px] font-bold rounded-lg transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer flex items-center gap-1"
                          id={`btn_add_cart_${item.id}`}
                        >
                          <Plus size={10} strokeWidth={4} />
                          <span>{t.addToCart}</span>
                        </button>
                      )
                    ) : (
                      <button
                        disabled
                        className="px-3 py-1.5 bg-zinc-900 text-gray-500 text-[11px] font-bold rounded-lg cursor-not-allowed"
                      >
                        {t.outOfStock}
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* FLOATING ACTION CART ICON */}
      {cart.length > 0 && (
        <div className="fixed bottom-8 right-8 z-40" id="floating_cart_fab">
          <motion.button
            whileHover={{ scale: 1.08, y: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setShowCart(true); setPaymentSuccess(false); setPaymentError(''); }}
            className="p-4 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black rounded-3xl shadow-2xl shadow-amber-500/30 font-extrabold flex items-center gap-3 cursor-pointer z-50 border border-amber-400/20"
            id="fab_order_cart"
          >
            <ShoppingBag size={20} className="animate-pulse" />
            <span className="text-xs font-black px-1.5 bg-black text-amber-500 rounded-lg font-mono">
              {cart.reduce((s, c) => s + c.quantity, 0)}
            </span>
            <span className="text-xs font-black font-mono">{calcTotal()} EGP</span>
          </motion.button>
        </div>
      )}

      {/* SHOPPING CART OVERLAY DRAWER */}
      <AnimatePresence>
        {showCart && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-end" id="cart_drawer_mask">
            {/* Click outside dismisses */}
            <div className="absolute inset-0" onClick={() => setShowCart(false)}></div>

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-zinc-950/95 backdrop-blur-xl border-l border-zinc-900 w-full max-w-md h-full flex flex-col justify-between shadow-2xl relative z-10"
              id="cart_drawer_body"
            >
              {/* Header */}
              <div className="p-4 bg-zinc-950 border-b border-zinc-900/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="text-amber-500" size={16} />
                  <h4 className="text-sm font-black text-white">{t.cart}</h4>
                </div>
                <button 
                  onClick={() => setShowCart(false)} 
                  className="p-1 hover:bg-zinc-900 text-gray-500 hover:text-white rounded-md cursor-pointer"
                  id="btn_close_cart"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                {cart.length === 0 ? (
                  <div className="h-48 flex flex-col items-center justify-center text-center gap-2 p-6">
                    <span className="text-3xl select-none">🧉</span>
                    <p className="text-xs text-gray-400">{t.cartEmpty}</p>
                  </div>
                ) : (
                  cart.map((cartItem, idx) => (
                    <div 
                      key={idx} 
                      className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-3 flex items-center justify-between gap-2"
                      id={`cart_item_row_${cartItem.item.id}`}
                    >
                      <div className="text-left rtl:text-right">
                        <p className="text-xs font-bold text-white">
                          {currentLang === 'en' ? cartItem.item.name_en : cartItem.item.name_ar}
                        </p>
                        <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                          {cartItem.item.price} EGP x {cartItem.quantity}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Incrementor Buttons */}
                        <div className="flex items-center bg-black border border-zinc-900 rounded-lg p-0.5">
                          <button
                            onClick={() => updateCartQty(cartItem.item.id, -1)}
                            className="p-1 text-gray-400 hover:text-red-400 cursor-pointer"
                          >
                            <Minus size={10} strokeWidth={2.5} />
                          </button>
                          <span className="text-[11px] font-mono font-bold text-amber-500 px-1">{cartItem.quantity}</span>
                          <button
                            onClick={() => addToCartIndex(cartItem.item)}
                            disabled={cartItem.quantity >= cartItem.item.stock}
                            className={`p-1 ${cartItem.quantity >= cartItem.item.stock ? 'text-gray-700 cursor-not-allowed' : 'text-gray-400 hover:text-green-400 cursor-pointer'}`}
                          >
                            <Plus size={10} strokeWidth={2.5} />
                          </button>
                        </div>

                        {/* Trash */}
                        <button
                          onClick={() => clearItemFromCart(cartItem.item.id)}
                          className="p-1.5 hover:bg-red-950/20 text-gray-500 hover:text-red-400 rounded-md cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Checkout Portal Trigger Container */}
              {cart.length > 0 && (
                <div className="p-5 bg-gradient-to-b from-zinc-950/40 to-black/90 border-t border-zinc-900 flex flex-col gap-4 shadow-[0_-8px_30px_rgba(0,0,0,0.5)]">
                  <div className="flex flex-col gap-1.5 border-b border-zinc-900 pb-3" id="client_checkout_breakdown">
                    {/* Subtotal */}
                    <div className="flex justify-between items-center text-xs font-semibold text-gray-400">
                      <span>{currentLang === 'en' ? 'Subtotal' : 'الإجمالي الفرعي'}</span>
                      <span className="font-mono">{calcSubtotal()} EGP</span>
                    </div>

                    {/* Delivery Charge */}
                    <div className="flex justify-between items-center text-xs font-semibold text-gray-400">
                      <span>{currentLang === 'en' ? 'Delivery Fee' : 'خدمة التوصيل'}</span>
                      {isDeliveryOrder() ? (
                        <span className="font-mono text-amber-500">+ {deliveryFee} EGP</span>
                      ) : (
                        <span className="text-gray-500 text-[10px] uppercase font-bold">
                          {currentLang === 'en' ? 'Walk-In / Pickup' : 'استلام من الفرع (مجاني)'}
                        </span>
                      )}
                    </div>

                    {/* Discount Amount */}
                    {activeCoupon && (
                      <div className="flex justify-between items-center text-xs font-semibold text-brand-primary">
                        <span>{currentLang === 'en' ? 'Discount Applied' : 'قيمة الخصم'}</span>
                        <span className="font-mono">- {calcDiscount()} EGP</span>
                      </div>
                    )}

                    {/* Grand Total */}
                    <div className="flex justify-between items-center text-xs font-black text-white pt-2 border-t border-zinc-900/40">
                      <span className="uppercase tracking-wider">{t.total}</span>
                      <span className="text-amber-500 font-mono text-lg font-black">{calcTotal()} EGP</span>
                    </div>

                    {/* Promo Coupon Applier */}
                    <div className="mt-2.5 pt-2.5 border-t border-zinc-900/60 flex flex-col gap-1.5 text-left rtl:text-right">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-500">
                        {currentLang === 'en' ? '🏷️ Got a Promo Coupon Code?' : '🏷️ هل لديك كود خصم؟'}
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponCodeInput}
                          onChange={e => setCouponCodeInput(e.target.value)}
                          placeholder="e.g. NINO20"
                          disabled={!!activeCoupon}
                          className="flex-1 px-3 py-1.5 bg-black border border-zinc-900 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500/50 font-mono uppercase"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={!!activeCoupon}
                          className="px-3.5 bg-zinc-900 hover:bg-zinc-800 text-amber-500 hover:text-amber-400 disabled:text-gray-650 rounded-lg text-[10px] font-black uppercase cursor-pointer transition-colors border border-zinc-900"
                        >
                          {currentLang === 'en' ? 'Apply' : 'تطبيق'}
                        </button>
                      </div>
                      {couponError && <p className="text-[9px] text-red-500 font-semibold">{couponError}</p>}
                      {couponSuccessMsg && <p className="text-[9px] text-emerald-500 font-semibold">{couponSuccessMsg}</p>}
                      {activeCoupon && (
                        <div className="flex justify-between items-center bg-brand-primary/10 border border-brand-primary/15 rounded-lg p-2.5 mt-1">
                          <div className="text-[9px] text-brand-primary font-bold">
                            <span>🏷️ {activeCoupon.code} - </span>
                            <span>{currentLang === 'en' ? activeCoupon.description_en : activeCoupon.description_ar}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveCoupon(null);
                              setCouponCodeInput('');
                              setCouponSuccessMsg('');
                            }}
                            className="text-rose-500 hover:text-rose-450 text-[10px] font-black uppercase tracking-wider cursor-pointer ml-1"
                          >
                            {currentLang === 'en' ? 'Remove' : 'إزالة'}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Inform the customer always of the delivery cost setting */}
                    <div className="text-[10px] text-gray-500 text-center mt-1 bg-black/30 py-1.5 px-2.5 rounded-lg border border-zinc-900/60 leading-relaxed">
                      {currentLang === 'en' 
                        ? `ℹ️ Delivery fee is ${deliveryFee} EGP (charged only if delivery address is provided)`
                        : `ℹ️ تكلفة خدمة التوصيل هي ${deliveryFee} ج.م (تُطبق فقط عند كتابة عنوان التوصيل)`
                      }
                    </div>
                  </div>

                  {!showCheckout ? (
                    <button
                      onClick={() => { setShowCheckout(true); setPaymentSuccess(false); setPaymentError(''); }}
                      className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-amber-500/10 cursor-pointer flex items-center justify-center gap-2 transition-transform duration-300 active:scale-[0.98]"
                      id="btn_trigger_checkout"
                    >
                      <Plus size={14} strokeWidth={3} />
                      <span>{t.checkoutButton}</span>
                    </button>
                  ) : (
                    <form onSubmit={handlePlaceOrder} className="flex flex-col gap-4.5 pt-2" id="checkout_inner_form">
                      
                      <div className="border-t border-zinc-900/60 pt-4 mb-1">
                        <span className="text-[10px] font-extrabold text-amber-500/90 uppercase tracking-widest flex items-center gap-1.5 justify-center md:justify-start">
                          <User size={12} />
                          {t.customerInfo}
                        </span>
                      </div>

                      {/* Customer Fields */}
                      <div className="flex flex-col gap-1.5 text-left定位 rtl:text-right">
                        <label className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-400">{t.fullName}</label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={e => setCustomerName(e.target.value)}
                          placeholder="e.g. Ahmed Guezouli"
                          className="px-3 py-2 bg-zinc-950 border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all font-medium"
                          id="input_full_name"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-left rtl:text-right">
                        <label className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-400">{t.phoneLabel}</label>
                        <input
                          type="text"
                          required
                          value={customerPhone}
                          onChange={e => setCustomerPhone(e.target.value)}
                          placeholder="e.g. 01152263135"
                          className="px-3 py-2 bg-zinc-950 border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all font-mono"
                          id="input_phone"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-left rtl:text-right">
                        <label className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-400">{t.addressLabel}</label>
                        <input
                          type="text"
                          value={deliveryAddress}
                          onChange={e => setDeliveryAddress(e.target.value)}
                          placeholder="e.g. Dover school, block 8"
                          className="px-3 py-2 bg-zinc-950 border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all font-medium"
                          id="input_address"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-left rtl:text-right">
                        <label className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-400">{t.notesLabel}</label>
                        <textarea
                          rows={2}
                          value={notes}
                          onChange={e => setNotes(e.target.value)}
                          placeholder="Special directions..."
                          className="px-3 py-2 bg-zinc-950 border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all font-medium resize-none"
                          id="input_notes"
                        />
                      </div>

                      {/* Payment Toggle */}
                      <div className="flex flex-col gap-2 text-left rtl:text-right mt-1">
                        <label className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-400">{t.paymentMethod}</label>
                        <div className="grid grid-cols-2 gap-2.5 mt-1">
                          <button
                            type="button"
                            onClick={() => { setPaymentMethod('cash'); setPaymentError(''); }}
                            className={`py-2 px-3 rounded-xl text-[10px] font-extrabold uppercase tracking-wide border transition-all duration-350 cursor-pointer ${
                              paymentMethod === 'cash'
                                ? 'bg-amber-500/5 text-amber-500 border-amber-500/40 shadow-lg shadow-amber-500/5'
                                : 'bg-zinc-950 border-zinc-900 text-gray-400 hover:text-white hover:border-zinc-850'
                            }`}
                            id="btn_toggle_cash"
                          >
                            💵 {t.cashOnDelivery}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('card')}
                            className={`py-2 px-3 rounded-xl text-[10px] font-extrabold uppercase tracking-wide border transition-all duration-350 cursor-pointer ${
                              paymentMethod === 'card'
                                ? 'bg-amber-500/5 text-amber-500 border-amber-500/40 shadow-lg shadow-amber-500/5'
                                : 'bg-zinc-950 border-zinc-900 text-gray-400 hover:text-white hover:border-zinc-850'
                            }`}
                            id="btn_toggle_card"
                          >
                            💳 {t.creditCard}
                          </button>
                        </div>
                      </div>

                      {/* VISA SECURE CREDIT CARD PANELS */}
                      {paymentMethod === 'card' && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="bg-zinc-950/60 p-4 rounded-2xl border border-zinc-900 flex flex-col gap-3 mt-2"
                          id="visa_sim_container"
                        >
                          <div className="flex items-center gap-1.5 border-b border-zinc-900 pb-2 mb-1 justify-between">
                            <span className="text-[9px] font-extrabold text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
                              <CreditCard size={11} />
                              {t.cardInfo}
                            </span>
                            <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest bg-zinc-950 px-2 py-0.5 rounded-md border border-zinc-900">256-Bit SSL Secured</span>
                          </div>

                          <div className="flex flex-col gap-1 text-left rtl:text-right">
                            <label className="text-[8px] font-extrabold uppercase tracking-wider text-zinc-400">{t.cardNumber}</label>
                            <input
                              type="text"
                              required
                              value={cardNumber}
                              onChange={e => setCardNumber(e.target.value.replace(/\D/g, '').substring(0, 16))}
                              placeholder="4242 •••• •••• 4242"
                              className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-[11px] text-white focus:outline-none focus:border-amber-500/50 font-mono tracking-widest"
                              id="visa_card_number"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="flex flex-col gap-1 text-left rtl:text-right">
                              <label className="text-[8px] font-extrabold uppercase tracking-wider text-zinc-400">{t.expiryDate}</label>
                              <input
                                type="text"
                                required
                                value={cardExpiry}
                                onChange={e => {
                                  let val = e.target.value.replace(/\D/g, '');
                                  if (val.length > 2) val = val.substring(0, 2) + '/' + val.substring(2, 4);
                                  setCardExpiry(val);
                                }}
                                placeholder="12/28"
                                className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-[11px] text-white focus:outline-none focus:border-amber-500/50 font-mono text-center tracking-wider"
                                id="visa_expiry"
                              />
                            </div>
                            <div className="flex flex-col gap-1 text-left">
                              <label className="text-[8px] font-extrabold uppercase tracking-wider text-zinc-400">{t.cvv}</label>
                              <input
                                type="password"
                                required
                                value={cardCvv}
                                onChange={e => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 3))}
                                placeholder="•••"
                                className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-[11px] text-white focus:outline-none focus:border-amber-500/50 font-mono text-center tracking-widest"
                                id="visa_cvv"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col gap-1 text-left">
                            <label className="text-[8px] font-extrabold uppercase tracking-wider text-zinc-400">{t.cardName}</label>
                            <input
                              type="text"
                              required
                              value={billingName}
                              onChange={e => setBillingName(e.target.value)}
                              placeholder="Name on credit card"
                              className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-[11px] text-white focus:outline-none focus:border-amber-500/50"
                              id="visa_billing_name"
                            />
                          </div>

                          {/* Payment State Display messaging */}
                          {paymentError && (
                            <div className="bg-rose-950/20 text-rose-450 text-[9px] font-black p-2 rounded-xl border border-rose-900 text-center uppercase tracking-wide">
                              {paymentError}
                            </div>
                          )}
                          {paymentSuccess && (
                            <div className="bg-emerald-950/30 text-emerald-400 text-[10px] font-black p-2 rounded-xl border border-emerald-900 text-center flex items-center justify-center gap-1.5 animate-bounce">
                              <CheckCircle size={10} />
                              {t.paymentSuccess}
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* PLACE ORDER FINAL BUTTON */}
                      <button
                        type="submit"
                        disabled={isProcessingPayment}
                        className="w-full mt-3 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-xs uppercase tracking-wider rounded-2xl shadow-2xl shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:bg-zinc-900 disabled:text-zinc-650 disabled:border disabled:border-zinc-950 disabled:cursor-not-allowed transition-all duration-300"
                        id="btn_place_order_final"
                      >
                        {isProcessingPayment ? (
                          <>
                            <div className="h-3.5 w-3.5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                            <span className="tracking-widest">{t.processing}</span>
                          </>
                        ) : (
                          <>
                            <Award size={13} strokeWidth={3} />
                            <span className="tracking-wider">{t.placeOrder}</span>
                          </>
                        )}
                      </button>

                    </form>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* NINO COMMUNITY RATINGS & REVIEWS SECTION */}
      <div 
        className="bg-zinc-950/80 border border-zinc-900 rounded-[2rem] p-6.5 mt-8 flex flex-col gap-6"
        id="community_reviews_section"
      >
        <div className="flex flex-col gap-1 border-b border-zinc-900 pb-3 text-left rtl:text-right">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2 justify-start">
            <span>⭐ {currentLang === 'en' ? 'Nino Guest Book & Reviews' : 'آراء زوار كافيه نينو'}</span>
          </h3>
          <p className="text-[10px] text-gray-500">
            {currentLang === 'en' ? 'Read real-time feedbacks from coffee lovers or drop your own rating!' : 'شاهد تعليقات زبائننا المباشرة وشاركنا تجربتك الخاصة!'}
          </p>
        </div>

        {/* Reviews Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Form to submit review */}
          <div className="bg-zinc-900/40 border border-zinc-900 rounded-2xl p-5 flex flex-col gap-4 text-left rtl:text-right">
            <h4 className="text-xs font-black text-brand-primary uppercase tracking-wide">
              {currentLang === 'en' ? '✍️ Leave a Quick Review' : '✍️ شاركنا تقييمك ورأيك'}
            </h4>
            
            <form onSubmit={handleSubmitReview} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-zinc-500">
                  {currentLang === 'en' ? 'Select Rating Star' : 'اختر التقييم بالنجوم'}
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(star => {
                    const isSelected = star <= userReviewRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setUserReviewRating(star)}
                        className={`text-base cursor-pointer transform active:scale-90 transition-transform ${
                          isSelected ? 'text-amber-500' : 'text-zinc-750'
                        }`}
                      >
                        ★
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider font-extrabold text-zinc-500">
                  {currentLang === 'en' ? 'Your Comment / Feedback' : 'تعليقك أو رسالتك'}
                </label>
                <textarea
                  rows={2}
                  value={userReviewComment}
                  onChange={e => setUserReviewComment(e.target.value)}
                  placeholder={currentLang === 'en' ? 'Type your genuine taste experience...' : 'اكتب تعليقك هنا بكل أمانة...'}
                  className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50 resize-none font-medium"
                />
              </div>

              {reviewSubmitSuccess && (
                <p className="text-[10px] text-green-500 font-bold">
                  {currentLang === 'en' ? 'Thank you! Your feedback has been published.' : 'شكراً جزيلاً! تم نشر تقييمك بنجاح.'}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-brand-primary text-black font-black text-[10px] uppercase tracking-wider rounded-xl hover:brightness-115 active:scale-98 transition-all cursor-pointer shadow-md shadow-brand-primary/5"
              >
                {currentLang === 'en' ? 'Submit Feedback' : 'نشر التقييم الآن'}
              </button>
            </form>
          </div>

          {/* Dynamic Feed list */}
          <div className="flex flex-col gap-3 max-h-[240px] overflow-y-auto pr-1">
            {reviews.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center p-6 text-gray-500 text-[10px]">
                {currentLang === 'en' ? 'No reviews yet. Be the first to rate us!' : 'لا توجد تعليقات بعد، كن أول من يكتب لنا!'}
              </div>
            ) : (
              reviews.map((rev, index) => (
                <div 
                  key={index}
                  className="bg-zinc-900/20 border border-zinc-900/60 rounded-xl p-3.5 text-left rtl:text-right flex flex-col gap-1.5 hover:border-zinc-800 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-200">{rev.customerName}</span>
                    <span className="text-[9px] font-mono text-zinc-650">{rev.date}</span>
                  </div>
                  <div className="flex gap-0.5 text-amber-500 text-[10px]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                    {Array.from({ length: 5 - rev.rating }).map((_, i) => (
                      <span key={i} className="text-zinc-800">★</span>
                    ))}
                  </div>
                  <p className="text-[11px] text-gray-400 font-medium leading-relaxed mt-0.5">"{rev.comment}"</p>
                </div>
              ))
            )}
          </div>

        </div>
      </div>

      {/* DYNAMIC CUSTOMER AUTH POPUP MODAL */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="customer_auth_modal">
            {/* Click outside close */}
            <div className="absolute inset-0" onClick={() => setShowAuthModal(false)}></div>
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-zinc-950/95 border border-zinc-900 w-full max-w-sm rounded-[2rem] p-6 shadow-2xl relative z-10 text-left rtl:text-right"
            >
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
                <span className="text-xs font-black uppercase text-amber-500 tracking-wider">
                  {authMode === 'login' ? (currentLang === 'en' ? '🔐 Sign In' : '🔐 دخول الأعضاء') : 
                   authMode === 'register' ? (currentLang === 'en' ? '🔑 Register Member' : '🔑 تسجيل عضوية') : 
                   (currentLang === 'en' ? '💡 Reset PIN' : '💡 استعادة الرمز')}
                </span>
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="p-1 hover:bg-zinc-900 text-gray-500 hover:text-white rounded-md cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {authError && (
                <div className="bg-rose-950/20 text-rose-500 border border-rose-900 p-2.5 rounded-xl text-[10px] font-black text-center mb-3 uppercase tracking-wide">
                  {authError}
                </div>
              )}

              {authMode === 'login' && (
                <form onSubmit={handleCustomerLoginSubmit} className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-wider font-extrabold text-zinc-500">{currentLang === 'en' ? 'Email Address' : 'البريد الإلكتروني'}</label>
                    <input
                      type="email"
                      required
                      value={authForm.email}
                      onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
                      placeholder="delicious@nino.com"
                      className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50"
                    />
                  </div>
                  
                  <button
                    type="submit"
                    className="w-full mt-2 py-3 bg-brand-primary text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all hover:brightness-110 active:scale-95 shadow-lg shadow-brand-primary/10"
                  >
                    {currentLang === 'en' ? 'Sign In Securely' : 'تسجيل دخول آمن'}
                  </button>

                  <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-2">
                    <button type="button" onClick={() => setAuthMode('register')} className="hover:text-brand-primary transition-colors">
                      {currentLang === 'en' ? 'Create Account' : 'حساب جديد'}
                    </button>
                    <button type="button" onClick={() => setAuthMode('forgot')} className="hover:text-amber-500 transition-colors">
                      {currentLang === 'en' ? 'Forgot PIN?' : 'نسيت الرمز؟'}
                    </button>
                  </div>
                </form>
              )}

              {authMode === 'register' && (
                <form onSubmit={handleCustomerRegisterSubmit} className="flex flex-col gap-3.5">
                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] uppercase tracking-wider font-extrabold text-zinc-500">{currentLang === 'en' ? 'Full Name' : 'الاسم بالكامل'}</label>
                    <input
                      type="text"
                      required
                      value={authForm.fullName}
                      onChange={e => setAuthForm({ ...authForm, fullName: e.target.value })}
                      placeholder="Ahmed Guezouli"
                      className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] uppercase tracking-wider font-extrabold text-zinc-500">{currentLang === 'en' ? 'Mobile Number' : 'رقم الهاتف'}</label>
                    <input
                      type="text"
                      required
                      value={authForm.phone}
                      onChange={e => setAuthForm({ ...authForm, phone: e.target.value })}
                      placeholder="01152263135"
                      className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50 font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] uppercase tracking-wider font-extrabold text-zinc-500">{currentLang === 'en' ? 'Email Address' : 'البريد الإلكتروني'}</label>
                    <input
                      type="email"
                      required
                      value={authForm.email}
                      onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
                      placeholder="delicious@nino.com"
                      className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] uppercase tracking-wider font-extrabold text-zinc-500">{currentLang === 'en' ? 'Default Delivery Address' : 'عنوان التوصيل الافتراضي'}</label>
                    <input
                      type="text"
                      value={authForm.address}
                      onChange={e => setAuthForm({ ...authForm, address: e.target.value })}
                      placeholder="Dover American school, 9th dist"
                      className="px-3 py-2 bg-black border border-zinc-900 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3 bg-brand-primary text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all hover:brightness-110 active:scale-95 shadow-lg"
                  >
                    {currentLang === 'en' ? 'Register Now' : 'تسجيل العضوية'}
                  </button>

                  <button type="button" onClick={() => setAuthMode('login')} className="text-center text-[10px] font-bold text-gray-400 mt-1 hover:text-brand-primary">
                    {currentLang === 'en' ? 'Already have an account? Sign In' : 'لديك حساب بالفعل؟ سجل دخولك'}
                  </button>
                </form>
              )}

              {authMode === 'forgot' && (
                <div className="flex flex-col gap-3 text-center">
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    {currentLang === 'en' 
                      ? 'Nino Coffee values your security! Simply use your default email address as the login identifier. No complex passwords needed.'
                      : 'أمن حسابك يهمنا! يمكنك تسجيل الدخول ببساطة باستخدام بريدك الإلكتروني كمعرف وحيد لحسابك دون الحاجة لكلمات مرور معقدة.'}
                  </p>
                  <button
                    onClick={() => setAuthMode('login')}
                    className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-[10px] font-black uppercase tracking-wider"
                  >
                    {currentLang === 'en' ? 'Back to Sign In' : 'العودة لتسجيل الدخول'}
                  </button>
                </div>
              )}

              {/* Simulated Google & SMS Phone Sign-In triggers */}
              <div className="mt-4 pt-4 border-t border-zinc-900 flex flex-col gap-2 text-center">
                <div className="flex items-center gap-2 justify-center">
                  <span className="h-px bg-zinc-900 flex-1"></span>
                  <span className="text-[8px] uppercase tracking-widest text-zinc-650 font-bold">Fast SSO Auth</span>
                  <span className="h-px bg-zinc-900 flex-1"></span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const googleUser = {
                        id: 'usr_g_sim',
                        fullName: 'Ahmed Ibrahim',
                        email: 'ahibrahimgad@gmail.com',
                        phone: '01152263135',
                        whatsapp: '01152263135',
                        address: '9th district, Al Baraka Mall',
                        favoriteProducts: [],
                        segment: 'vip'
                      };
                      setLoggedInUser(googleUser);
                      localStorage.setItem('nino_customer_user', JSON.stringify(googleUser));
                      setShowAuthModal(false);
                    }}
                    className="py-2 bg-zinc-950 border border-zinc-900 hover:bg-zinc-900 text-white rounded-xl text-[9px] font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span className="text-[10px]">🌐</span>
                    <span>Google</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const phoneUser = {
                        id: 'usr_p_sim',
                        fullName: 'Nino Coffee Lover',
                        email: 'lover@nino.com',
                        phone: '01152263135',
                        whatsapp: '01152263135',
                        address: 'Next to Dover school',
                        favoriteProducts: [],
                        segment: 'member'
                      };
                      setLoggedInUser(phoneUser);
                      localStorage.setItem('nino_customer_user', JSON.stringify(phoneUser));
                      setShowAuthModal(false);
                    }}
                    className="py-2 bg-zinc-950 border border-zinc-900 hover:bg-zinc-900 text-white rounded-xl text-[9px] font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span className="text-[10px]">📱</span>
                    <span>SMS OTP</span>
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DYNAMIC SLIDING CUSTOMER PROFILE PANEL */}
      <AnimatePresence>
        {showProfilePanel && loggedInUser && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-end" id="customer_profile_drawer_mask">
            <div className="absolute inset-0" onClick={() => setShowProfilePanel(false)}></div>

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-zinc-950/95 backdrop-blur-xl border-l border-zinc-900 w-full max-w-md h-full flex flex-col justify-between shadow-2xl relative z-10 text-left rtl:text-right"
              id="profile_drawer_body"
            >
              {/* Header */}
              <div className="p-4 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="text-amber-500" size={16} />
                  <h4 className="text-sm font-black text-white">{currentLang === 'en' ? 'My Nino Dashboard' : 'لوحة تحكم نينو الخاصة بي'}</h4>
                </div>
                <button 
                  onClick={() => setShowProfilePanel(false)} 
                  className="p-1 hover:bg-zinc-900 text-gray-500 hover:text-white rounded-md cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6">
                
                {/* Profile Card Summary */}
                <div className="bg-zinc-900/40 border border-zinc-900 rounded-2xl p-4 flex items-center gap-3.5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full blur-xl"></div>
                  
                  <div className="h-12 w-12 rounded-2xl bg-brand-primary text-black flex items-center justify-center font-black text-lg shadow-inner">
                    {loggedInUser.fullName[0].toUpperCase()}
                  </div>

                  <div className="z-10 text-left rtl:text-right">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-black text-white">{loggedInUser.fullName}</span>
                      <span className="text-[8px] font-black uppercase bg-brand-primary/10 text-brand-primary px-2.5 py-0.5 rounded-full border border-brand-primary/20">
                        {loggedInUser.segment === 'vip' ? (currentLang === 'en' ? '🌟 VIP Category' : '🌟 فئة مميزة') : (currentLang === 'en' ? '🌟 Club Member' : '🌟 عضو النادي')}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 font-medium mt-1">{loggedInUser.email} | {loggedInUser.phone}</p>
                  </div>
                </div>

                {/* Profile Details Listing */}
                <div className="flex flex-col gap-2">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-500 mb-1">{currentLang === 'en' ? '📋 Account Details' : '📋 تفاصيل الحساب'}</span>
                  <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-3 flex flex-col gap-2.5 text-xs">
                    <div className="flex justify-between border-b border-zinc-900/60 pb-1.5">
                      <span className="text-gray-500">{currentLang === 'en' ? 'WhatsApp Direct' : 'الواتساب المباشر'}</span>
                      <span className="font-semibold text-white">{loggedInUser.whatsapp || loggedInUser.phone}</span>
                    </div>
                    <div className="flex flex-col gap-1 text-left rtl:text-right">
                      <span className="text-gray-500">{currentLang === 'en' ? 'Delivery Address' : 'عنوان التوصيل الافتراضي'}</span>
                      <span className="font-semibold text-white leading-relaxed">{loggedInUser.address || (currentLang === 'en' ? 'None provided' : 'لم يحدد بعد')}</span>
                    </div>
                  </div>
                </div>

                {/* Favorite Drinks Bookmarks */}
                <div className="flex flex-col gap-2">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-500 mb-1">
                    ❤️ {currentLang === 'en' ? 'My Favorite Drinks' : 'مشروباتي المفضلة'}
                  </span>
                  
                  {(!loggedInUser.favoriteProducts || loggedInUser.favoriteProducts.length === 0) ? (
                    <div className="border border-dashed border-zinc-900 p-5 rounded-2xl text-center text-gray-500 text-[10px]">
                      {currentLang === 'en' ? 'No bookmarks saved yet. Click the heart icon on any drink!' : 'لم تقم بحفظ أي مشروب بعد، انقر على علامة القلب على مشروباتك المفضلة!'}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {loggedInUser.favoriteProducts.map((favId: string) => {
                        const targetItem = menu.find(m => m.id === favId);
                        if (!targetItem) return null;
                        return (
                          <div 
                            key={favId}
                            className="bg-zinc-900/30 border border-zinc-900 rounded-xl p-3 flex items-center justify-between gap-3 hover:border-zinc-800 transition-colors text-left rtl:text-right"
                          >
                            <div>
                              <p className="text-xs font-bold text-white">
                                {currentLang === 'en' ? targetItem.name_en : targetItem.name_ar}
                              </p>
                              <span className="text-[10px] font-mono text-amber-500">{targetItem.price} EGP</span>
                            </div>
                            
                            <button
                              onClick={() => {
                                addToCartIndex(targetItem);
                                setShowProfilePanel(false);
                                setShowCart(true);
                              }}
                              className="px-3 py-1.5 bg-brand-primary text-black font-extrabold text-[9px] uppercase rounded-lg hover:brightness-110 active:scale-95 transition-transform cursor-pointer"
                            >
                              {currentLang === 'en' ? 'Order' : 'طلب'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Customer Purchase History */}
                <div className="flex flex-col gap-2.5">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-500">
                    🕒 {currentLang === 'en' ? 'My Past Orders' : 'سجل طلباتي السابقة'}
                  </span>
                  
                  {pastOrders.length === 0 ? (
                    <div className="border border-dashed border-zinc-900 p-5 rounded-2xl text-center text-gray-500 text-[10px]">
                      {currentLang === 'en' ? 'No orders placed yet with this account.' : 'لا توجد طلبيات سابقة مسجلة في هذا الحساب.'}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3.5">
                      {pastOrders.map((ord, idx) => {
                        const statusColors: Record<string, string> = {
                          new: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
                          confirmed: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
                          preparing: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                          ready: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                          out_for_delivery: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
                          delivered: 'bg-zinc-800 text-zinc-400 border-zinc-850',
                          cancelled: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        };

                        return (
                          <div 
                            key={idx}
                            className="bg-zinc-950 border border-zinc-900 rounded-xl p-3.5 flex flex-col gap-2.5 text-xs text-left rtl:text-right"
                          >
                            <div className="flex justify-between items-center border-b border-zinc-900/60 pb-2">
                              <div>
                                <span className="font-extrabold text-white">#{ord.id}</span>
                                <span className="text-[9px] font-mono text-zinc-650 block mt-0.5">{ord.createdAt.substring(0, 10)}</span>
                              </div>
                              <span className={`text-[8px] uppercase font-extrabold tracking-widest px-2.5 py-1 rounded-md border ${statusColors[ord.status] || 'bg-zinc-800 text-zinc-400'}`}>
                                {ord.status}
                              </span>
                            </div>

                            <div className="flex flex-col gap-1 pr-1 pl-1">
                              {ord.items.map((i, iIdx) => (
                                <div key={iIdx} className="flex justify-between text-[11px] text-gray-400">
                                  <span>{i.quantity}x {currentLang === 'en' ? i.name_en : i.name_ar}</span>
                                  <span className="font-mono">{i.price * i.quantity} EGP</span>
                                </div>
                              ))}
                            </div>

                            <div className="flex justify-between items-center border-t border-zinc-900/60 pt-2 text-[11px]">
                              <span className="text-gray-500 uppercase font-black tracking-widest text-[9px]">{currentLang === 'en' ? 'Paid via' : 'الدفع بواسطة'} {ord.paymentMethod}</span>
                              <span className="font-black text-amber-500 text-sm font-mono">{ord.totalAmount} EGP</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

              {/* Footer logout */}
              <div className="p-4 bg-zinc-950 border-t border-zinc-900 flex justify-between gap-3">
                <button
                  onClick={handleCustomerLogout}
                  className="px-4 py-2.5 bg-rose-950/20 text-rose-500 hover:bg-rose-950/35 border border-rose-900/40 rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer"
                >
                  {currentLang === 'en' ? 'Logout Account' : 'تسجيل خروج الحساب'}
                </button>
                <button
                  onClick={() => setShowProfilePanel(false)}
                  className="px-4 py-2.5 bg-zinc-900 text-zinc-300 rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer"
                >
                  {currentLang === 'en' ? 'Close' : 'إغلاق'}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Sub components for quick icon helpers
function ClockIcon({ size, className = '' }) {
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
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

const settingsStoreEn = () => "9th district, Al Baraka Mall, Next to Dover American School, Inside El Nady Bakery";
const settingsStoreAr = () => "الحي التاسع مول البركة بجوار مدرسة دونر الامريكية داخل مخبوزات النادي.";
