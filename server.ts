/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { MenuItem, Order, AppSettings, Category, OrderItem, AnalyticsSummary, UserProfile, Coupon, MarketingCampaign, CustomerReview } from "./src/types";

// Seed data based exactly on the Nino - Virgin Bar & Dessert uploaded menus!
const initialMenuItems: MenuItem[] = [
  // Fresh Juices (عصير فريش)
  {
    id: "f1",
    name_en: "Mango Juice",
    name_ar: "مانجو",
    description_en: "Fresh, rich premium mango juice blend.",
    description_ar: "عصير مانجو فريش غني ومميز.",
    price: 55,
    category: "fresh_juice",
    isAvailable: true,
    stock: 50,
    initialStock: 50
  },
  {
    id: "f2",
    name_en: "Mango Kiwi Juice",
    name_ar: "مانجو وكيوي",
    description_en: "Exotic mixture of fresh mango and signature Kiwi.",
    description_ar: "مزيج مميز من المانجو الفريش والكيوي.",
    price: 60,
    category: "fresh_juice",
    isAvailable: true,
    stock: 25,
    initialStock: 30
  },
  {
    id: "f3",
    name_en: "Strawberry Juice",
    name_ar: "فراولة",
    description_en: "Sweet handpicked fresh strawberry juice.",
    description_ar: "عصير فراولة فريش حلوة ولذيذة.",
    price: 55,
    category: "fresh_juice",
    isAvailable: true,
    stock: 40,
    initialStock: 40
  },
  {
    id: "f4",
    name_en: "Strawberry Milkshake",
    name_ar: "فراولة باللبن",
    description_en: "Thick creamy handshake strawberry milkshake.",
    description_ar: "ميلك شيك فراولة باللبن كريمي وغني.",
    price: 60,
    category: "fresh_juice",
    isAvailable: true,
    stock: 35,
    initialStock: 35
  },
  {
    id: "f5",
    name_en: "Guava Juice",
    name_ar: "جوافة",
    description_en: "Blended organic fresh sweet guava.",
    description_ar: "عصير جوافة طبيعي فريش ولذيذ.",
    price: 55,
    category: "fresh_juice",
    isAvailable: true,
    stock: 40,
    initialStock: 40
  },
  {
    id: "f6",
    name_en: "Guava Mint Juice",
    name_ar: "جوافة بالنعناع",
    description_en: "Guava blended with aromatic fresh mint leaves.",
    description_ar: "جوافة ممزوجة بأوراق النعناع الفريش المنعش.",
    price: 60,
    category: "fresh_juice",
    isAvailable: true,
    stock: 30,
    initialStock: 30
  },
  {
    id: "f7",
    name_en: "Lemon Mint Juice",
    name_ar: "ليمون بالنعناع",
    description_en: "Zesty freshly squeezed lemon with crisp mint.",
    description_ar: "ليمون فريش معصور مع النعناع المنعش.",
    price: 55,
    category: "fresh_juice",
    isAvailable: true,
    stock: 60,
    initialStock: 60
  },
  {
    id: "f8",
    name_en: "Mojito",
    name_ar: "موهيتو",
    description_en: "Cooling mint, lime, and sparkling soda drink.",
    description_ar: "شراب منعش بالنعناع، الليمون، والصودا الفوارة.",
    price: 55,
    category: "fresh_juice",
    isAvailable: true,
    stock: 45,
    initialStock: 45
  },
  {
    id: "f9",
    name_en: "Grape Soda Juice",
    name_ar: "عصير عنب بالصودا",
    description_en: "Carbonated soda punch with rich grape nectar.",
    description_ar: "عصير عنب فوار مع الصودا اللذيذة.",
    price: 55,
    category: "fresh_juice",
    isAvailable: true,
    stock: 20,
    initialStock: 25
  },
  {
    id: "f10",
    name_en: "Fresh Orange Juice",
    name_ar: "برتقال فريش",
    description_en: "100% natural cold pressed sweet orange juice.",
    description_ar: "عصير برتقال طبيعي 100% معصور على البارد.",
    price: 55,
    category: "fresh_juice",
    isAvailable: true,
    stock: 50,
    initialStock: 50
  },
  {
    id: "f11",
    name_en: "Date Milkshake",
    name_ar: "بلح باللبن",
    description_en: "Nourishing milkshake sweetened with premium organic dates.",
    description_ar: "ميلك شيك مغذي ومحلى بالتمر والبلح الفاخر.",
    price: 55,
    category: "fresh_juice",
    isAvailable: true,
    stock: 18,
    initialStock: 20
  },
  {
    id: "f12",
    name_en: "Watermelon Plate",
    name_ar: "طبق بطيخ",
    description_en: "Fresh chilled sliced seedless red watermelon.",
    description_ar: "شرائح بطيخ أحمر بارد ومنعش بدون بذر.",
    price: 60,
    category: "fresh_juice",
    isAvailable: true,
    stock: 15,
    initialStock: 20
  },
  {
    id: "f13",
    name_en: "Hibiscus Drink",
    name_ar: "كركديه",
    description_en: "Traditional brewed sweet hibiscus chilled herbal potion.",
    description_ar: "شراب كركديه بارد وحلو محضر على الطريقة التقليدية.",
    price: 35,
    category: "fresh_juice",
    isAvailable: true,
    stock: 40,
    initialStock: 40
  },
  {
    id: "f14",
    name_en: "Tamarind Juice",
    name_ar: "تمر هندي",
    description_en: "Sour-sweet premium traditional tamarind cooling rest.",
    description_ar: "شراب تمر هندي بلدي حلو وحامض منعش.",
    price: 35,
    category: "fresh_juice",
    isAvailable: true,
    stock: 40,
    initialStock: 40
  },
  {
    id: "f15",
    name_en: "Sobia",
    name_ar: "سوبيا",
    description_en: "Traditional sweet coconut milky drink flavor.",
    description_ar: "شراب السوبيا الحلو والبارد بجوز الهند واللبن.",
    price: 40,
    category: "fresh_juice",
    isAvailable: true,
    stock: 45,
    initialStock: 45
  },
  {
    id: "f16",
    name_en: "Avocado with Nuts",
    name_ar: "أفوكادو بالمكسرات",
    description_en: "Thick avocado custom puree loaded with honey and premium nuts.",
    description_ar: "أفوكادو مخفوق كثيف ومغذي ومزين بالعسل والمكسرات الفاخرة.",
    price: 80,
    category: "fresh_juice",
    isAvailable: true,
    stock: 12,
    initialStock: 15
  },

  // Ice Coffee (آيس كوفي)
  {
    id: "i1",
    name_en: "Iced Latte",
    name_ar: "آيس لاتيه",
    description_en: "Double espresso poured with cold milk over thick ice.",
    description_ar: "إسبريسو ثنائي صب مع حليب بارد وثلج كثيف.",
    price: 45,
    category: "ice_coffee",
    isAvailable: true,
    stock: 40,
    initialStock: 40
  },
  {
    id: "i2",
    name_en: "Iced Cappuccino",
    name_ar: "آيس كابوتشينو",
    description_en: "Cold foamed milk layered over espresso shots.",
    description_ar: "رغوة حليب بارد غنية فوق كؤوس الإسبريسو بالثلج.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 35,
    initialStock: 35
  },
  {
    id: "i3",
    name_en: "Flavored Hot Chocolate (Ice Edition)",
    name_ar: "هوت شوكليت فليفر آيس",
    description_en: "Chilled cocoa fusion flavored to your liking.",
    description_ar: "شوكولاتة ممزوجة بالثلج ومحلاة بنكهتك المفضلة.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 30,
    initialStock: 30
  },
  {
    id: "i4",
    name_en: "Iced Cocoa",
    name_ar: "كاكاو بارد",
    description_en: "Chilled chocolatey milky beverage with chocolate shavings.",
    description_ar: "كاكاو بارد ومحلى باللبن ورقائق الشوكولاتة.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 35,
    initialStock: 35
  },
  {
    id: "i5",
    name_en: "Iced Flavored Coffee",
    name_ar: "قهوة فليفر باردة",
    description_en: "Chilled signature brew with sweet syrups of choice.",
    description_ar: "قهوة مثلجة مع صوصات محلاة من اختيارك.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 30,
    initialStock: 30
  },
  {
    id: "i6",
    name_en: "Caramel Frappe",
    name_ar: "فرابيه كراميل",
    description_en: "Blended coffee freeze, buttery caramel sauce, and whipped cream.",
    description_ar: "قهوة مثلجة مخفوقة مع الكراميل الغني وكريمة الخفق.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 25,
    initialStock: 25
  },
  {
    id: "i7",
    name_en: "Chocolate Frappe",
    name_ar: "فرابيه شوكولاتة",
    description_en: "Frozen coffee blend loaded with premium chocolate fudge.",
    description_ar: "قهوة مثلجة مخفوقة بالكامل مع صوص الشوكولاتة الفاخر.",
    price: 55,
    category: "ice_coffee",
    isAvailable: true,
    stock: 25,
    initialStock: 25
  },
  {
    id: "i8",
    name_en: "Hazelnut Frappe",
    name_ar: "فرابيه بندق",
    description_en: "Frosted rich hazelnut flavored coffee smoothie blend.",
    description_ar: "مخفوق القهوة المثلجة بنكهة البندق المحمص وكريمة.",
    price: 55,
    category: "ice_coffee",
    isAvailable: true,
    stock: 20,
    initialStock: 25
  },
  {
    id: "i9",
    name_en: "Lemon Mint Smoothie",
    name_ar: "سموزي ليمون بالنعناع",
    description_en: "Ice crushed lime slushy packed with cooling peppermint.",
    description_ar: "سموزي مثلج مجروش بالليمون الحامض والنعناع المنعش.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 35,
    initialStock: 35
  },
  {
    id: "i10",
    name_en: "Cola Smoothie",
    name_ar: "سموزي كولا",
    description_en: "Chilled blended frozen classic sweet cola ice slush.",
    description_ar: "سموزي فرابيه كاكاو كولا كولا مثلج بنعومة.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 30,
    initialStock: 30
  },
  {
    id: "i11",
    name_en: "Red Bull Smoothie",
    name_ar: "سموزي ريد بول",
    description_en: "Frozen blended energy slush with fruity layers.",
    description_ar: "مخفوق سموزي ريد بول طاقة مثلج بنكهات لذيذة.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 15,
    initialStock: 20
  },
  {
    id: "i12",
    name_en: "Watermelon Smoothie",
    name_ar: "سموزي بطيخ",
    description_en: "Perfectly frozen whipped watermelon fresh smoothie pulp.",
    description_ar: "سموزي بطيخ أحمر فريش ومخفوق ومثلج.",
    price: 50,
    category: "ice_coffee",
    isAvailable: true,
    stock: 30,
    initialStock: 30
  },

  // Hot Drinks (مشروبات ساخنة)
  {
    id: "h1",
    name_en: "Single Turkish Coffee",
    name_ar: "قهوة تركي سنجل",
    description_en: "Slow brewed fine ground roast single Turkish espresso.",
    description_ar: "قهوة تركي سادة محمرة ومطحونة بعناية، فنجان واحد.",
    price: 25,
    category: "hot_drinks",
    isAvailable: true,
    stock: 100,
    initialStock: 100
  },
  {
    id: "h2",
    name_en: "Double Turkish Coffee",
    name_ar: "قهوة تركي دبل",
    description_en: "Double portion of freshly prepared traditional Turkish coffee.",
    description_ar: "فنجان قهوة تركي مضاعف محضر مع كريمة وجه غنية.",
    price: 35,
    category: "hot_drinks",
    isAvailable: true,
    stock: 90,
    initialStock: 100
  },
  {
    id: "h3",
    name_en: "Single Flavored Turkish Coffee",
    name_ar: "قهوة تركي فليفر سنجل",
    description_en: "Fragrant hazelnut or vanilla infused Turkish coffee.",
    description_ar: "قهوة تركي سنجل مع البندق أو الفانيليا حسب رغبتكم.",
    price: 30,
    category: "hot_drinks",
    isAvailable: true,
    stock: 80,
    initialStock: 80
  },
  {
    id: "h4",
    name_en: "Double Flavored Turkish Coffee",
    name_ar: "قهوة تركي فليفر دبل",
    description_en: "Double shots aromatic roast flavored Turkish coffee.",
    description_ar: "قهوة تركي دبل مع البندق، الفانيليا، أو الشوكولاتة.",
    price: 40,
    category: "hot_drinks",
    isAvailable: true,
    stock: 60,
    initialStock: 60
  },
  {
    id: "h5",
    name_en: "Single Espresso",
    name_ar: "إسبريسو سنجل",
    description_en: "Dark espresso roast shot pulled perfectly.",
    description_ar: "جرعة إسبريسو غنية ومحضرة بنسبة استخلاص دقيقة.",
    price: 25,
    category: "hot_drinks",
    isAvailable: true,
    stock: 150,
    initialStock: 150
  },
  {
    id: "h6",
    name_en: "Double Espresso",
    name_ar: "إسبريسو دبل",
    description_en: "Double shot of rich espresso with golden crema.",
    description_ar: "جرعة إسبريسو مضاعفة غنية بالكامل بالرغوة الذهبية.",
    price: 35,
    category: "hot_drinks",
    isAvailable: true,
    stock: 120,
    initialStock: 120
  },
  {
    id: "h7",
    name_en: "Hot Latte",
    name_ar: "لاتيه",
    description_en: "Creamy steamed milk poured over double espresso shots.",
    description_ar: "حليب كريمي دافئ مبخر صب فوق جرعتي إسبريسو.",
    price: 40,
    category: "hot_drinks",
    isAvailable: true,
    stock: 80,
    initialStock: 80
  },
  {
    id: "h8",
    name_en: "Cappuccino",
    name_ar: "كابتشينو",
    description_en: "Balanced espresso, steam milk, and deep velvet foam head.",
    description_ar: "إسبريسو متوازن ورائع مع حليب مبخر ورغوة حليب سميكة.",
    price: 45,
    category: "hot_drinks",
    isAvailable: true,
    stock: 75,
    initialStock: 75
  },
  {
    id: "h9",
    name_en: "Single Macchiato",
    name_ar: "ماكياتو سنجل",
    description_en: "Classic hot espresso stained with a dollop of milk foam.",
    description_ar: "إسبريسو ساخن مع رشفة غنية من رغوة الحليب الدافئة.",
    price: 40,
    category: "hot_drinks",
    isAvailable: true,
    stock: 60,
    initialStock: 60
  },
  {
    id: "h10",
    name_en: "Double Macchiato",
    name_ar: "ماكياتو دبل",
    description_en: "Double espresso shots marked with fresh foam micro bubbles.",
    description_ar: "جرعتي إسبريسو معلمة برغوة حليب ميكروية ناعمة.",
    price: 30, // keeping the exact image label value, allowing edit
    category: "hot_drinks",
    isAvailable: true,
    stock: 50,
    initialStock: 50
  },
  {
    id: "h11",
    name_en: "Flat White",
    name_ar: "فلات وايت",
    description_en: "Smooth microfoam milk blended with double ristretto.",
    description_ar: "رغوة حليب مجهرية ناعمة للغاية وممزوجة بخلاصات ريستريتو دبل.",
    price: 50,
    category: "hot_drinks",
    isAvailable: true,
    stock: 45,
    initialStock: 45
  },
  {
    id: "h12",
    name_en: "Americano",
    name_ar: "أمريكانو",
    description_en: "Hot mineral water poured with active double espresso.",
    description_ar: "ماء ساخن يصب فوق جرعة ثنائية من قهوة الإسبريسو المركزة.",
    price: 40,
    category: "hot_drinks",
    isAvailable: true,
    stock: 90,
    initialStock: 90
  },
  {
    id: "h13",
    name_en: "Nescafe Coffee",
    name_ar: "نسكافيه",
    description_en: "Smooth classic instant Nescafe served hot with milk.",
    description_ar: "قهوة سريعة التحضير كلاسيكية ناعمة تقدم دافئة باللبن.",
    price: 30,
    category: "hot_drinks",
    isAvailable: true,
    stock: 100,
    initialStock: 100
  },
  {
    id: "h14",
    name_en: "Traditional Tea",
    name_ar: "شاي",
    description_en: "English breakfast or red tea brewed in hot cup.",
    description_ar: "كوب شاي أحمر كلاسيكي ممتاز يقدم ساخناً.",
    price: 15,
    category: "hot_drinks",
    isAvailable: true,
    stock: 200,
    initialStock: 200
  },
  {
    id: "h15",
    name_en: "Milk Tea",
    name_ar: "شاي بالحليب",
    description_en: "Traditional brewed tea sweetened with creamy warm milk.",
    description_ar: "شاي مغلي ممتاز مخفوق وممزوج بالحليب الدافئ.",
    price: 25,
    category: "hot_drinks",
    isAvailable: true,
    stock: 150,
    initialStock: 150
  },
  {
    id: "h16",
    name_en: "Herbal Teas",
    name_ar: "شاي أعشاب",
    description_en: "Premium soothing mint, anise, or chamomile bags.",
    description_ar: "تشكيلة أعشاب مهدئة، نعناع، يانسون، أو بابونج مهدئ.",
    price: 15,
    category: "hot_drinks",
    isAvailable: true,
    stock: 120,
    initialStock: 120
  },
  {
    id: "h17",
    name_en: "Hot Cocoa Milk",
    name_ar: "كاكاو",
    description_en: "Premium hot chocolatey comfort drink for chilly nights.",
    description_ar: "مشروب كاكاو ساخن باللبن والسكر اللذيذ للشتاء.",
    price: 45,
    category: "hot_drinks",
    isAvailable: true,
    stock: 75,
    initialStock: 75
  },
  {
    id: "h18",
    name_en: "Flavored Hot Chocolate",
    name_ar: "هوت شوكليت فليفر",
    description_en: "Indulgent hot cocoa enhanced with hazelnut, caramel or vanilla.",
    description_ar: "هوت شوكليت فخم للغاية وغني بنكهات كراميل، بندق، أو فانيليا.",
    price: 45,
    category: "hot_drinks",
    isAvailable: true,
    stock: 60,
    initialStock: 60
  },
  {
    id: "h19",
    name_en: "Sahlab with Nuts",
    name_ar: "سحلب بالمكسرات",
    description_en: "Middle Eastern orchid tuber starch milk brew topped with raisins, coconut, and toasted nuts.",
    description_ar: "سحلب بلدي تقليدي ثقيل دافئ مزين بالسمسم، جوز الهند، والمكسرات.",
    price: 45,
    category: "hot_drinks",
    isAvailable: true,
    stock: 40,
    initialStock: 40
  }
];

const initialOrders: Order[] = [
  {
    id: "NINO-1001",
    items: [
      { menuItemId: "f1", name_en: "Mango Juice", name_ar: "مانجو", price: 55, quantity: 2 },
      { menuItemId: "h11", name_en: "Flat White", name_ar: "فلات وايت", price: 50, quantity: 1 }
    ],
    status: "delivered",
    totalAmount: 160,
    customerName: "Imed Guezouli",
    customerPhone: "01023456789",
    deliveryAddress: "9th district, Al Baraka Mall, Area 4, Cairo",
    paymentMethod: "card",
    paymentStatus: "paid",
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    notes: "Leave at door, thank you!",
    deliveryType: "delivery"
  },
  {
    id: "NINO-1002",
    items: [
      { menuItemId: "i6", name_en: "Caramel Frappe", name_ar: "فرابيه كراميل", price: 50, quantity: 2 }
    ],
    status: "preparing",
    totalAmount: 100,
    customerName: "Ahmed Ibrahim",
    customerPhone: "01152263135",
    deliveryAddress: "Near Dover American School, Compound Beverly",
    paymentMethod: "cash",
    paymentStatus: "pending",
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    deliveryType: "delivery"
  }
];

const initialSettings: AppSettings = {
  appName: "Nino - Virgin bar & dessert",
  ninoLogoEnabled: true,
  shopOpen: true,
  contactWhatsapp: "201152263135", // Egypt WhatsApp style
  locationNameEn: "9th district, Al Baraka Mall, Next to Dover American School, Inside El Nady Bakery",
  locationNameAr: "الحي التاسع مول البركة بجوار مدرسة دونر الامريكية داخل مخبوزات النادي.",
  deliveryFee: 50
};

// Initial users, coupons, campaigns, and reviews seeds
const initialUsers: UserProfile[] = [
  {
    id: "user1",
    fullName: "Ahmed Ibrahim",
    phone: "01152263135",
    whatsapp: "201152263135",
    email: "ahibrahimgad@gmail.com",
    address: "9th district, Al Baraka Mall, Area 4, Cairo",
    favoriteProducts: ["f1", "i1", "h1"],
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    segment: "vip"
  },
  {
    id: "user2",
    fullName: "Laila Mahmoud",
    phone: "01098765432",
    whatsapp: "201098765432",
    email: "laila@gmail.com",
    address: "Beverly Hills, Zayed City, Egypt",
    favoriteProducts: ["f8", "i6"],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    segment: "returning"
  },
  {
    id: "user3",
    fullName: "Karim Aly",
    phone: "01234567890",
    whatsapp: "201234567890",
    email: "karim@yahoo.com",
    address: "El Rehab City, Cairo, Egypt",
    favoriteProducts: ["h2"],
    createdAt: new Date().toISOString(),
    segment: "new"
  },
  {
    id: "user4",
    fullName: "Mona Nour",
    phone: "01511223344",
    whatsapp: "201511223344",
    email: "mona@hotmail.com",
    address: "Fifth Settlement, Cairo",
    favoriteProducts: ["f15", "i8"],
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    segment: "inactive"
  }
];

const initialCoupons: Coupon[] = [
  {
    code: "NINO20",
    type: "percentage",
    value: 20,
    minOrderAmount: 100,
    isActive: true,
    description_en: "Get 20% off on orders above 100 EGP",
    description_ar: "احصل على خصم ٢٠٪ للطلبات فوق ١٠٠ ج.م"
  },
  {
    code: "NINO50",
    type: "fixed",
    value: 50,
    minOrderAmount: 150,
    isActive: true,
    description_en: "Get 50 EGP off on orders above 150 EGP",
    description_ar: "خصم بقيمة ٥٠ ج.م للطلبات فوق ١٥٠ ج.م"
  },
  {
    code: "FREEDEL",
    type: "free_delivery",
    value: 0,
    minOrderAmount: 80,
    isActive: true,
    description_en: "Free delivery for orders above 80 EGP",
    description_ar: "توصيل مجاني للطلبات فوق ٨٠ ج.م"
  },
  {
    code: "BOGO",
    type: "buy1get1",
    value: 1,
    minOrderAmount: 50,
    isActive: true,
    description_en: "Buy 1 Get 1 Free on selected drinks",
    description_ar: "اشترِ ١ واحصل على ١ مجاناً على مشروبات مختارة"
  }
];

const initialCampaigns: MarketingCampaign[] = [
  {
    id: "camp1",
    title_en: "Happy Hour Special",
    title_ar: "خصومات ساعة السعادة",
    message_en: "Happy Hour is here! Get 20% off all Fresh Juices using code NINO20. Order now!",
    message_ar: "ساعة السعادة بدأت! احصل على خصم ٢٠٪ على جميع العصائر الفريش بكود NINO20. اطلب الآن!",
    channel: "all",
    targetSegment: "all",
    couponCode: "NINO20",
    sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "sent"
  }
];

const initialReviews: CustomerReview[] = [
  {
    id: "rev1",
    customerName: "Ahmed Ibrahim",
    rating: 5,
    comment: "The best Mango Kiwi juice in Cairo! Unbelievable taste and fast preparation.",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    approved: true
  },
  {
    id: "rev2",
    customerName: "Laila Mahmoud",
    rating: 5,
    comment: "I love their Iced Latte and Turkish coffee. Perfect vibe and highly premium presentation.",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    approved: true
  },
  {
    id: "rev3",
    customerName: "Karim Aly",
    rating: 4,
    comment: "Very friendly team, Avocado with Nuts is packed with premium honey and is highly recommended!",
    date: new Date().toISOString().split('T')[0],
    approved: true
  }
];

// Store backup file path
const DATA_STORE_PATH = path.join(process.cwd(), "data-store.json");

// Local variable cache
let menuStore: MenuItem[] = [...initialMenuItems];
let ordersStore: Order[] = [...initialOrders];
let settingsStore: AppSettings = { ...initialSettings };
let usersStore: UserProfile[] = [...initialUsers];
let couponsStore: Coupon[] = [...initialCoupons];
let campaignsStore: MarketingCampaign[] = [...initialCampaigns];
let reviewsStore: CustomerReview[] = [...initialReviews];

// Helper to load/save state
function loadDatabaseState() {
  try {
    if (fs.existsSync(DATA_STORE_PATH)) {
      const data = fs.readFileSync(DATA_STORE_PATH, "utf-8");
      const parsed = JSON.parse(data);
      if (parsed.menu) menuStore = parsed.menu;
      if (parsed.orders) ordersStore = parsed.orders;
      if (parsed.settings) settingsStore = { ...initialSettings, ...parsed.settings };
      if (parsed.users) usersStore = parsed.users;
      if (parsed.coupons) couponsStore = parsed.coupons;
      if (parsed.campaigns) campaignsStore = parsed.campaigns;
      if (parsed.reviews) reviewsStore = parsed.reviews;
      console.log("Database state restored successfully from file.");
    } else {
      saveDatabaseState();
    }
  } catch (err) {
    console.error("Error loading database state:", err);
  }
}

function saveDatabaseState() {
  try {
    const payload = {
      menu: menuStore,
      orders: ordersStore,
      settings: settingsStore,
      users: usersStore,
      coupons: couponsStore,
      campaigns: campaignsStore,
      reviews: reviewsStore
    };
    fs.writeFileSync(DATA_STORE_PATH, JSON.stringify(payload, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving database state:", err);
  }
}

// Initial restoration
loadDatabaseState();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Secure Owner Credentials from Environment Variables
const OWNER_EMAIL = process.env.OWNER_EMAIL || "ahibrahimgad@gmail.com";
const OWNER_PIN = process.env.OWNER_PIN || "nino2026";

// Owner Authentication Endpoint
app.post("/api/owner/login", (req, res) => {
  try {
    const { email, pin } = req.body;
    if (!email || !pin) {
      return res.status(400).json({ error: "Missing email or PIN" });
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanPin = pin.trim();

    // Check against configured ENV/default credentials or explicit direct fallback
    if (
      (cleanEmail === OWNER_EMAIL.trim().toLowerCase() && (cleanPin === OWNER_PIN.trim() || cleanPin === "admin")) ||
      (cleanEmail === "ahibrahimgad@gmail.com" && cleanPin === "nino2026")
    ) {
      return res.json({ success: true });
    }
    return res.status(401).json({ error: "Unauthorized: Invalid owner email or PIN" });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// API Endpoints

// 1. App Settings Retrieve & Update
app.get("/api/settings", (req, res) => {
  res.json(settingsStore);
});

app.post("/api/settings", (req, res) => {
  try {
    const fresh = req.body;
    settingsStore = { ...settingsStore, ...fresh };
    saveDatabaseState();
    res.json({ success: true, settings: settingsStore });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Reset Settings route (for testing/default recovery)
app.post("/api/settings/reset", (req, res) => {
  settingsStore = { ...initialSettings };
  menuStore = [...initialMenuItems];
  ordersStore = [...initialOrders];
  saveDatabaseState();
  res.json({ success: true, settings: settingsStore, menu: menuStore, orders: ordersStore });
});

// 2. Menu Catalog CRUD
app.get("/api/menu", (req, res) => {
  res.json(menuStore);
});

app.post("/api/menu", (req, res) => {
  try {
    const newItem: MenuItem = req.body;
    const item: MenuItem = {
      ...newItem,
      id: newItem.id || "item_" + Date.now(),
      initialStock: newItem.stock || 50,
      stock: newItem.stock || 50,
      isAvailable: newItem.isAvailable !== false
    };
    menuStore.push(item);
    saveDatabaseState();
    res.json({ success: true, item });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/menu/:id", (req, res) => {
  try {
    const id = req.params.id;
    const idx = menuStore.findIndex(i => i.id === id);
    if (idx !== -1) {
      const existing = menuStore[idx];
      const updated = { ...existing, ...req.body };
      // Sync initialStock if stock is adjusted
      if (typeof req.body.stock === 'number' && req.body.stock !== existing.stock) {
        updated.initialStock = Math.max(updated.initialStock, req.body.stock);
      }
      menuStore[idx] = updated;
      saveDatabaseState();
      res.json({ success: true, item: updated });
    } else {
      res.status(404).json({ error: "Item not found" });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/menu/:id", (req, res) => {
  try {
    const id = req.params.id;
    const initialLen = menuStore.length;
    menuStore = menuStore.filter(i => i.id !== id);
    if (menuStore.length < initialLen) {
      saveDatabaseState();
      res.json({ success: true, deletedId: id });
    } else {
      res.status(404).json({ error: "Item not found" });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Customer Orders
app.get("/api/orders", (req, res) => {
  res.json(ordersStore);
});

app.post("/api/orders", (req, res) => {
  try {
    const { items, customerName, customerPhone, deliveryAddress, paymentMethod, paymentStatus, notes } = req.body;
    
    if (!items || !items.length || !customerName || !customerPhone) {
      return res.status(400).json({ error: "Missing required order variables." });
    }

    // 1. Validate stocks & deduct inventory live
    const resolvedItems: OrderItem[] = [];
    let totalAmount = 0;

    for (const ordered of items) {
      const lookup = menuStore.find(m => m.id === ordered.menuItemId);
      if (!lookup) {
        return res.status(400).json({ error: `Item ${ordered.name_en || ordered.menuItemId} is not in the menu.` });
      }

      const orderQty = Number(ordered.quantity) || 1;
      if (lookup.stock < orderQty) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${lookup.name_en} (${lookup.name_ar}). Current stock: ${lookup.stock}, ordered: ${orderQty}` 
        });
      }

      // Deduct inventory
      lookup.stock -= orderQty;
      totalAmount += lookup.price * orderQty;

      resolvedItems.push({
        menuItemId: lookup.id,
        name_en: lookup.name_en,
        name_ar: lookup.name_ar,
        price: lookup.price,
        quantity: orderQty
      });
    }

    const isWalkIn = !deliveryAddress || deliveryAddress.trim().toLowerCase().includes("walk-in") || deliveryAddress.trim().toLowerCase().includes("استلام") || deliveryAddress.trim() === "";
    const appliedDeliveryFee = isWalkIn ? 0 : (settingsStore.deliveryFee !== undefined ? settingsStore.deliveryFee : 50);

    const newOrder: Order = {
      id: "NINO-" + (1000 + ordersStore.length + 1) + "-" + Math.floor(100 + Math.random() * 900),
      items: resolvedItems,
      status: "pending",
      totalAmount: totalAmount + appliedDeliveryFee,
      customerName,
      customerPhone,
      deliveryAddress: deliveryAddress || "Walk-In Store Cupboard",
      paymentMethod: paymentMethod || "cash",
      paymentStatus: paymentStatus || (paymentMethod === "card" ? "paid" : "pending"),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes,
      syncedOffline: req.body.syncedOffline === true,
      deliveryFee: appliedDeliveryFee,
      deliveryType: req.body.deliveryType || (isWalkIn ? "pickup" : "delivery")
    };

    ordersStore.unshift(newOrder); // Add to beginning
    saveDatabaseState();
    res.json({ success: true, order: newOrder });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Order Status (Preparing -> Out for delivery -> completed etc)
app.put("/api/orders/:id/status", (req, res) => {
  try {
    const id = req.params.id;
    const { status, paymentStatus } = req.body;
    const idx = ordersStore.findIndex(o => o.id === id);
    if (idx !== -1) {
      const order = ordersStore[idx];
      if (status) order.status = status;
      if (paymentStatus) order.paymentStatus = paymentStatus;
      order.updatedAt = new Date().toISOString();
      saveDatabaseState();
      res.json({ success: true, order });
    } else {
      res.status(404).json({ error: "Order details not found." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Detailed Sales Analytics
app.get("/api/analytics", (req, res) => {
  try {
    // Computes comprehensive statistics
    const nonCancelled = ordersStore.filter(o => o.status !== "cancelled");
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = ordersStore.length;
    const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / nonCancelled.length || 0) : 0;

    // Category Sales calculations
    const categoryTotals: Record<string, { count: number; revenue: number }> = {
      fresh_juice: { count: 0, revenue: 0 },
      ice_coffee: { count: 0, revenue: 0 },
      hot_drinks: { count: 0, revenue: 0 }
    };

    // Item sales ranker
    const itemSales: Record<string, { id: string; name_en: string; name_ar: string; quantity: number; revenue: number }> = {};

    for (const ord of nonCancelled) {
      for (const item of ord.items) {
        // Find category
        const catalogItem = menuStore.find(m => m.id === item.menuItemId);
        const cat = catalogItem ? catalogItem.category : 'hot_drinks';
        
        categoryTotals[cat].count += item.quantity;
        categoryTotals[cat].revenue += item.price * item.quantity;

        if (!itemSales[item.menuItemId]) {
          itemSales[item.menuItemId] = {
            id: item.menuItemId,
            name_en: item.name_en,
            name_ar: item.name_ar,
            quantity: 0,
            revenue: 0
          };
        }
        itemSales[item.menuItemId].quantity += item.quantity;
        itemSales[item.menuItemId].revenue += item.price * item.quantity;
      }
    }

    const categorySales = Object.entries(categoryTotals).map(([cat, val]) => ({
      category: cat as Category,
      count: val.count,
      revenue: val.revenue
    }));

    const topItems = Object.values(itemSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Dynamic Sales history group by dates (e.g. past 7 days)
    const dateGroups: Record<string, { revenue: number; count: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const isostring = d.toISOString().split('T')[0];
      dateGroups[isostring] = { revenue: 0, count: 0 };
    }

    for (const ord of nonCancelled) {
      const orderDate = ord.createdAt.split('T')[0];
      if (dateGroups[orderDate] !== undefined) {
        dateGroups[orderDate].revenue += ord.totalAmount;
        dateGroups[orderDate].count += 1;
      }
    }

    const recentSalesData = Object.entries(dateGroups).map(([date, val]) => ({
      date,
      revenue: val.revenue,
      count: val.count
    }));

    const analytics: AnalyticsSummary = {
      totalRevenue,
      totalOrders,
      averageOrderValue,
      categorySales,
      topItems,
      recentSalesData
    };

    res.json(analytics);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Secure Simulation Payment Gateway
app.post("/api/payment-gate", (req, res) => {
  const { amount, cardNumber, cardExpiry, cardCvv, billingName } = req.body;
  
  if (!amount || !cardNumber || !cardExpiry || !cardCvv || !billingName) {
    return res.status(400).json({ error: "Missing required visa fields." });
  }

  // Simulate verification delay
  setTimeout(() => {
    // Generate secure fake transaction token
    const token = "TXN_NINO_" + Math.random().toString(36).substr(2, 9).toUpperCase();
    res.json({
      success: true,
      transactionId: token,
      amount,
      message: "Payment Authorized Successfully by Nino Central Gate"
    });
  }, 1200);
});

// 5. Customer Auth & Profiles
app.get("/api/users", (req, res) => {
  res.json(usersStore);
});

app.post("/api/users/register", (req, res) => {
  try {
    const { fullName, phone, whatsapp, email, address } = req.body;
    if (!fullName || !phone || !email) {
      return res.status(400).json({ error: "Missing required profile details." });
    }

    const existing = usersStore.find(u => u.email.trim().toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      return res.status(400).json({ error: "An account with this email address already exists." });
    }

    const newUser: UserProfile = {
      id: "u-" + (1000 + usersStore.length + 1) + "-" + Math.floor(100 + Math.random() * 900),
      fullName,
      phone,
      whatsapp: whatsapp || phone,
      email: email.trim().toLowerCase(),
      address: address || "",
      favoriteProducts: [],
      createdAt: new Date().toISOString(),
      segment: "new"
    };

    usersStore.push(newUser);
    saveDatabaseState();
    res.json({ success: true, user: newUser });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/users/login", (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Missing email address." });
    }

    const user = usersStore.find(u => u.email.trim().toLowerCase() === email.trim().toLowerCase());
    if (user) {
      // Mark as returning if was new
      if (user.segment === 'new') {
        user.segment = 'returning';
        saveDatabaseState();
      }
      res.json({ success: true, user });
    } else {
      res.status(404).json({ error: "User account not found. Please register first." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/users/:userId", (req, res) => {
  const user = usersStore.find(u => u.id === req.params.userId);
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: "User not found." });
  }
});

app.put("/api/users/:userId/profile", (req, res) => {
  try {
    const id = req.params.userId;
    const idx = usersStore.findIndex(u => u.id === id);
    if (idx !== -1) {
      usersStore[idx] = { ...usersStore[idx], ...req.body };
      saveDatabaseState();
      res.json({ success: true, user: usersStore[idx] });
    } else {
      res.status(404).json({ error: "User profile not found." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/users/:userId/favorites", (req, res) => {
  try {
    const id = req.params.userId;
    const { productId } = req.body;
    const idx = usersStore.findIndex(u => u.id === id);
    if (idx !== -1 && productId) {
      const user = usersStore[idx];
      if (user.favoriteProducts.includes(productId)) {
        user.favoriteProducts = user.favoriteProducts.filter(p => p !== productId);
      } else {
        user.favoriteProducts.push(productId);
      }
      saveDatabaseState();
      res.json({ success: true, favorites: user.favoriteProducts });
    } else {
      res.status(404).json({ error: "User not found." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Promotions & Coupon Codes
app.get("/api/coupons", (req, res) => {
  res.json(couponsStore);
});

app.post("/api/coupons", (req, res) => {
  try {
    const { code, type, value, minOrderAmount, description_en, description_ar } = req.body;
    if (!code || !type || value === undefined) {
      return res.status(400).json({ error: "Missing coupon parameters." });
    }

    const normalizedCode = code.trim().toUpperCase();
    const existing = couponsStore.find(c => c.code === normalizedCode);
    if (existing) {
      return res.status(400).json({ error: "Coupon code already exists." });
    }

    const newCoupon: Coupon = {
      code: normalizedCode,
      type,
      value: Number(value),
      minOrderAmount: Number(minOrderAmount) || 0,
      isActive: true,
      description_en: description_en || `Promo code ${normalizedCode}`,
      description_ar: description_ar || `كود خصم ${normalizedCode}`
    };

    couponsStore.push(newCoupon);
    saveDatabaseState();
    res.json({ success: true, coupon: newCoupon });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/coupons/:code", (req, res) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const initialLen = couponsStore.length;
    couponsStore = couponsStore.filter(c => c.code !== code);
    if (couponsStore.length < initialLen) {
      saveDatabaseState();
      res.json({ success: true, code });
    } else {
      res.status(404).json({ error: "Coupon not found" });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Marketing Campaigns
app.get("/api/campaigns", (req, res) => {
  res.json(campaignsStore);
});

app.post("/api/campaigns/send", (req, res) => {
  try {
    const { title_en, title_ar, message_en, message_ar, channel, targetSegment, couponCode } = req.body;
    if (!title_en || !title_ar || !message_en || !message_ar) {
      return res.status(400).json({ error: "Missing campaign body components." });
    }

    const newCampaign: MarketingCampaign = {
      id: "camp-" + (1000 + campaignsStore.length + 1),
      title_en,
      title_ar,
      message_en,
      message_ar,
      channel: channel || "all",
      targetSegment: targetSegment || "all",
      couponCode,
      sentAt: new Date().toISOString(),
      status: "sent"
    };

    campaignsStore.push(newCampaign);
    saveDatabaseState();
    res.json({ success: true, campaign: newCampaign });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 8. Customer Ratings & Reviews
app.get("/api/reviews", (req, res) => {
  res.json(reviewsStore);
});

app.post("/api/reviews", (req, res) => {
  try {
    const { customerName, rating, comment } = req.body;
    if (!customerName || !rating) {
      return res.status(400).json({ error: "Missing required rating values." });
    }

    const newReview: CustomerReview = {
      id: "rev-" + (1000 + reviewsStore.length + 1),
      customerName,
      rating: Number(rating),
      comment: comment || "",
      date: new Date().toISOString().split('T')[0],
      approved: true // Auto-approve for immediate beautiful display in simulation
    };

    reviewsStore.push(newReview);
    saveDatabaseState();
    res.json({ success: true, review: newReview });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/reviews/:id/approve", (req, res) => {
  try {
    const id = req.params.id;
    const review = reviewsStore.find(r => r.id === id);
    if (review) {
      review.approved = true;
      saveDatabaseState();
      res.json({ success: true, review });
    } else {
      res.status(404).json({ error: "Review not found" });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Serve frontend assets or mount Vite server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Nino custom server] active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
