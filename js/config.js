/**
 * إعدادات متجر الأبراج تيليكوم (Al-Abraj Telecom) المركزية
 * عدّل هذه القيم فقط لتخصيص المتجر أو رقم الواتساب أو العملات والمدن.
 */
window.STORE_CONFIG = {
  brandName: 'الأبراج تيليكوم',
  brandEn: 'Al-Abraj Telecom',
  brandSubtitle: 'حضرموت • القطن • الخط السريع',
  storeAddress: 'حضرموت، القطن، الخط السريع',
  tagline: 'وجهتك التقنية في حضرموت (القطن — الخط السريع) للهواتف والسماعات والساعات الذكية بأسعار المفرد والجملة، مع الطلب الفوري والتنسيق عبر واتساب.',

  // رقم الواتساب التجاري بصيغة دولية بدون + أو مسافات
  whatsappNumber: '967774766461',
  whatsappDisplay: '+967 774 766 461',
  workingHours: 'يومياً من 9 صباحاً حتى 11 مساءً • حضرموت، القطن، الخط السريع',

  defaultCurrency: 'USD',
  currencies: {
    USD: { code: 'USD', symbol: '$', label: 'دولار أمريكي', rate: 1, decimals: 2 },
    SAR: { code: 'SAR', symbol: 'ر.س', label: 'ريال سعودي', rate: 3.75, decimals: 0 },
    YER: { code: 'YER', symbol: 'ر.ي', label: 'ريال يمني', rate: 535, decimals: 0 }
  },

  deliveryCities: [
    'حضرموت - القطن (الخط السريع)',
    'حضرموت - سيئون',
    'حضرموت - شبام',
    'حضرموت - تريم',
    'حضرموت - المكلا',
    'صنعاء',
    'عدن',
    'تعز',
    'إب',
    'مأرب',
    'الحديدة',
    'الرياض (شحن دولي)',
    'جدة (شحن دولي)',
    'مدينة أخرى'
  ],

  paymentMethods: [
    { id: 'cod', label: 'الدفع عند الاستلام', desc: 'ادفع نقداً عند استلام طلبك وفحصه' },
    { id: 'transfer', label: 'حوالة مالية / صرافة', desc: 'نرسل لك بيانات الاستلام مباشرة عبر واتساب' },
    { id: 'wallet', label: 'محفظة إلكترونية / تحويل بنكي', desc: 'إرسال رقم الحساب وتأكيد الإيصال عبر واتساب' },
    { id: 'pickup', label: 'الاستلام من المحل (القطن - الخط السريع)', desc: 'احجز طلبك عبر واتساب واستلمه مباشرة من المتجر' },
    { id: 'negotiate', label: 'تنسيق مباشر عبر واتساب', desc: 'اتفق مع فريق المبيعات على الطريقة الأنسب لك' }
  ],

  shippingBannerText: 'حضرموت، القطن، الخط السريع • توصيل سريع للمحافظات • شحن مجاني للطلبات فوق $100',
  freeShippingThresholdUSD: 100,
  standardShippingUSD: 4,

  storeUrl: 'https://weweyaho-ui.github.io/Om811ar/',
  privacyUrl: './privacy.html',
  flashSaleHours: 8,

  categories: [
    { id: 'all', name: 'جميع المنتجات', icon: 'grid', image: './assets/images/prod-bundle-tech.jpg' },
    { id: 'phones', name: 'الهواتف الذكية', icon: 'smartphone', image: './assets/images/prod-phone.jpg' },
    { id: 'audio', name: 'الصوتيات والسماعات', icon: 'headphones', image: './assets/images/prod-headphones.jpg' },
    { id: 'watches', name: 'الساعات الذكية', icon: 'watch', image: './assets/images/prod-watch.jpg' },
    { id: 'bundles', name: 'الباقات والتوفير', icon: 'package', image: './assets/images/prod-bundle-tech.jpg' },
    { id: 'wholesale', name: 'عروض الجملة', icon: 'layers', image: './assets/images/prod-wholesale-pack.jpg' }
  ]
};
