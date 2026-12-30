/**
 * كتالوج منتجات متجر الأبراج تيليكوم (Al-Abraj Telecom)
 * الأسعار الأساسية بالدولار (USD) ويتم تحويلها تلقائياً للعملة المختارة (USD / SAR / YER).
 * كل منتج يحتوي على تسعير متدرج (مفرد وجملة) وتفاصيل ومواصفات وتقييمات، ويمكن التعديل أو الإضافة من "إعدادات التاجر".
 */
window.DEFAULT_PRODUCTS = [
  {
    id: 'ab-101',
    sku: 'AB-PH-256T',
    name: 'هاتف ذكي فلاجشيب تيتانيوم 256GB — إصدار الكاميرا الثلاثية',
    shortDesc: 'شاشة AMOLED بمعدل 120Hz، بطارية 5000mAh، هيكل تيتانيوم أزرق ليلي مقاوم للماء والغبار.',
    category: 'phones',
    priceUSD: 449,
    oldPriceUSD: 549,
    rating: 4.9,
    reviewsCount: 318,
    soldCount: 1240,
    stock: 24,
    isFlashDeal: true,
    flashClaimedPct: 78,
    fastDelivery: true,
    featured: true,
    badge: 'الأكثر مبيعاً',
    image: './assets/images/prod-phone.jpg',
    video: './assets/videos/phones-showcase.webm',
    variants: ['تيتانيوم كحلي', 'أسود مطفي', 'أزرق ملكي'],
    sizes: ['128GB', '256GB', '512GB'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 449, label: 'قطعة مفرد' },
      { minQty: 3, unitPriceUSD: 422, label: 'جملة صغيرة (3+)' },
      { minQty: 10, unitPriceUSD: 395, label: 'جملة تجار (10+)' }
    ],
    specs: [
      { k: 'المعالج', v: 'ثماني النواة 4nm فائق الكفاءة' },
      { k: 'الذاكرة', v: '12GB RAM + 256GB تخزين داخلي' },
      { k: 'الكاميرا', v: 'ثلاثية 50MP + عدسة عريضة + تقريب بصري' },
      { k: 'البطارية', v: '5000mAh مع شحن سريع 65W' },
      { k: 'الضمان', v: 'ضمان تشغيلي لمدة 12 شهراً' }
    ],
    reviews: [
      { author: 'أحمد العولقي', rating: 5, text: 'وصلني الجهاز مغلفاً بالكرتون الأصلي والتنسيق عبر الواتساب كان سريعاً وواضحاً.' },
      { author: 'محمد الحميري', rating: 5, text: 'تصميم فخم جداً والشاشة سريعة، تعامل راقٍ وتوصيل في الوقت.' }
    ]
  },
  {
    id: 'ab-102',
    sku: 'AB-PH-PRO-B',
    name: 'هاتف برو ماكس أزرق كوبالت 512GB — تصوير ليلي احترافي',
    shortDesc: 'هيكل زجاجي مطفي بلون أزرق كوبالت مميز، عدسات تصوير ليلية متقدمة وشحن لاسلكي سريع.',
    category: 'phones',
    priceUSD: 529,
    oldPriceUSD: 629,
    rating: 4.9,
    reviewsCount: 184,
    soldCount: 640,
    stock: 16,
    isFlashDeal: true,
    flashClaimedPct: 72,
    fastDelivery: true,
    featured: true,
    badge: 'إصدار خاص',
    image: './assets/images/prod-phone-pro.jpg',
    video: './assets/videos/phones-showcase.webm',
    variants: ['أزرق كوبالت', 'أسود ليل'],
    sizes: ['256GB', '512GB', '1TB'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 529, label: 'قطعة مفرد' },
      { minQty: 3, unitPriceUSD: 498, label: 'جملة صغيرة (3+)' },
      { minQty: 10, unitPriceUSD: 465, label: 'جملة تجار (10+)' }
    ],
    specs: [
      { k: 'الشاشة', v: '6.7 إنش OLED LTPO 120Hz' },
      { k: 'الكاميرا الخلفية', v: 'ثلاثية مع تثبيت بصري OIS' },
      { k: 'المقاومة', v: 'IP68 ضد الماء والغبار' },
      { k: 'الشحن', v: 'سريع 67W + شحن لاسلكي 30W' }
    ],
    reviews: [
      { author: 'مازن القدسي', rating: 5, text: 'اللون الأزرق الكوبالت على الطبيعة أفخم بكثير، والتصوير الليلي ممتاز.' }
    ]
  },
  {
    id: 'ab-103',
    sku: 'AB-PH-OBS-L',
    name: 'هاتف لايت بشاشة كاملة AMOLED — أسود أوبسيديان 128GB',
    shortDesc: 'شاشة بلا حواف نقية، أداء سلس للمهام اليومية والألعاب الخفيفة، بطارية تدوم يومين.',
    category: 'phones',
    priceUSD: 279,
    oldPriceUSD: 339,
    rating: 4.7,
    reviewsCount: 229,
    soldCount: 980,
    stock: 38,
    isFlashDeal: false,
    flashClaimedPct: 0,
    fastDelivery: true,
    featured: true,
    badge: 'قيمة ممتازة',
    image: './assets/images/prod-phone-display.jpg',
    video: './assets/videos/phones-showcase.webm',
    variants: ['أسود أوبسيديان', 'رمادي تيتانيوم'],
    sizes: ['128GB', '256GB'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 279, label: 'قطعة مفرد' },
      { minQty: 5, unitPriceUSD: 255, label: 'جملة صغيرة (5+)' },
      { minQty: 15, unitPriceUSD: 235, label: 'جملة تجار (15+)' }
    ],
    specs: [
      { k: 'الشاشة', v: '6.5 إنش AMOLED حواف فائقة النحافة' },
      { k: 'الذاكرة', v: '8GB RAM + 128GB تخزين' },
      { k: 'البصمة', v: 'بصمة مدمجة أسفل الشاشة' },
      { k: 'البطارية', v: '5000mAh' }
    ],
    reviews: [
      { author: 'وليد السالمي', rating: 5, text: 'أفضل هاتف في فئته السعرية، خفيف وسريع.' }
    ]
  },
  {
    id: 'ab-104',
    sku: 'AB-HD-NC1',
    name: 'سماعات رأس لاسلكية عازلة للضوضاء برو ANC — أسود × أزرق',
    shortDesc: 'عزل ضوضاء نشط حتى 42dB، صوت نقي متوازن، وسائد جلدية فائقة الراحة، بطارية 60 ساعة.',
    category: 'audio',
    priceUSD: 68,
    oldPriceUSD: 98,
    rating: 4.8,
    reviewsCount: 245,
    soldCount: 890,
    stock: 46,
    isFlashDeal: true,
    flashClaimedPct: 65,
    fastDelivery: true,
    featured: true,
    badge: 'خصم 31%',
    image: './assets/images/prod-headphones.jpg',
    video: './assets/videos/audio-showcase.webm',
    variants: ['أسود × أزرق ملكي', 'أزرق معدني', 'أسود مطفي'],
    sizes: ['مقاس قياسي قابل للتعديل'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 68, label: 'قطعة مفرد' },
      { minQty: 5, unitPriceUSD: 56, label: 'جملة صغيرة (5+)' },
      { minQty: 20, unitPriceUSD: 46, label: 'جملة تجار (20+)' }
    ],
    specs: [
      { k: 'الاتصال', v: 'Bluetooth 5.3 + كابل AUX' },
      { k: 'البطارية', v: 'حتى 60 ساعة تشغيل متواصل' },
      { k: 'العزل', v: 'Active Noise Cancellation هجين' },
      { k: 'الشحن', v: 'USB-C شحن سريع 10 دقائق = 5 ساعات' }
    ],
    reviews: [
      { author: 'سارة باوزير', rating: 5, text: 'مريحة جداً على الأذن وصوت البيس قوي ونقي، والتوصيل خلال يومين.' },
      { author: 'خالد اليافعي', rating: 5, text: 'أخذت 5 حبات بسعر الجملة وكانت الجودة ممتازة ومغلفة.' }
    ]
  },
  {
    id: 'ab-105',
    sku: 'AB-HD-CBL',
    name: 'سماعات ستوديو لاسلكية إصدار كوبالت أزرق — Hi-Res Audio',
    shortDesc: 'هيكل أنيق مطلي بلون أزرق ملكي معدني، مايكروفون عازل للمكالمات والاجتماعات والألعاب.',
    category: 'audio',
    priceUSD: 74,
    oldPriceUSD: 105,
    rating: 4.9,
    reviewsCount: 152,
    soldCount: 530,
    stock: 31,
    isFlashDeal: false,
    flashClaimedPct: 0,
    fastDelivery: true,
    featured: true,
    badge: 'جديد',
    image: './assets/images/prod-headphones-blue.jpg',
    video: './assets/videos/audio-showcase.webm',
    variants: ['أزرق كوبالت', 'أسود × أزرق'],
    sizes: ['مقاس قياسي'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 74, label: 'قطعة مفرد' },
      { minQty: 5, unitPriceUSD: 62, label: 'جملة صغيرة (5+)' },
      { minQty: 20, unitPriceUSD: 52, label: 'جملة تجار (20+)' }
    ],
    specs: [
      { k: 'الجودة الصوتية', v: 'Hi-Res Wireless بمشغلات 40mm' },
      { k: 'زمن الاستجابة', v: 'منخفض للألعاب ومشاهدة الفيديو' },
      { k: 'الاقتران', v: 'اتصال بجهازين في نفس الوقت' }
    ],
    reviews: [
      { author: 'عمر الدبعي', rating: 5, text: 'لونها الأزرق مذهل والصوت واضح جداً في الاجتماعات.' }
    ]
  },
  {
    id: 'ab-106',
    sku: 'AB-HD-BLK',
    name: 'سماعات رأس لاسلكية ستيلث أسود مطفي — بطارية طويلة المدى',
    shortDesc: 'تصميم أسود كلاسيكي هادئ مناسب للعمل والسفر، قابلة للطي بسهولة مع صوت متوازن عميق.',
    category: 'audio',
    priceUSD: 59,
    oldPriceUSD: 82,
    rating: 4.7,
    reviewsCount: 198,
    soldCount: 1040,
    stock: 58,
    isFlashDeal: false,
    flashClaimedPct: 0,
    fastDelivery: true,
    featured: false,
    badge: 'سعر الجملة',
    image: './assets/images/prod-headphones-black.jpg',
    video: './assets/videos/audio-showcase.webm',
    variants: ['أسود ستيلث مطفي'],
    sizes: ['مقاس قياسي'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 59, label: 'قطعة مفرد' },
      { minQty: 6, unitPriceUSD: 47, label: 'جملة صغيرة (6+)' },
      { minQty: 25, unitPriceUSD: 38, label: 'جملة تجار (25+)' }
    ],
    specs: [
      { k: 'الوزن', v: '230 جم خفيفة ومريحة' },
      { k: 'التشغيل', v: '50 ساعة استماع متواصل' },
      { k: 'الميكروفون', v: 'ENC لتنقية الصوت أثناء المكالمات' }
    ],
    reviews: [
      { author: 'ياسر العامري', rating: 5, text: 'بسعرها وجودتها ما لها منافس، أنصح فيها وبقوة.' }
    ]
  },
  {
    id: 'ab-107',
    sku: 'AB-WT-NVY',
    name: 'ساعة ذكية ألترا مقاومة للماء — سير أزرق كحلي رياضي',
    shortDesc: 'شاشة كاملة عالية السطوع، قياس نبض القلب والنوم والأكسجين، الرد على المكالمات عبر البلوتوث.',
    category: 'watches',
    priceUSD: 42,
    oldPriceUSD: 65,
    rating: 4.8,
    reviewsCount: 412,
    soldCount: 1620,
    stock: 72,
    isFlashDeal: true,
    flashClaimedPct: 84,
    fastDelivery: true,
    featured: true,
    badge: 'عرض البرق',
    image: './assets/images/prod-watch.jpg',
    video: './assets/videos/watches-showcase.webm',
    variants: ['أسود / سير كحلي', 'أسود أوبسيديان', 'أزرق ملكي'],
    sizes: ['45mm', '49mm'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 42, label: 'قطعة مفرد' },
      { minQty: 5, unitPriceUSD: 34, label: 'جملة صغيرة (5+)' },
      { minQty: 25, unitPriceUSD: 27, label: 'جملة تجار (25+)' }
    ],
    specs: [
      { k: 'المقاومة', v: 'IP68 ضد الماء والغبار' },
      { k: 'البطارية', v: 'حتى 7 أيام استخدام طبيعي' },
      { k: 'المستشعرات', v: 'نبض القلب + الأكسجين + خطوات' },
      { k: 'التوافق', v: 'Android و iOS' }
    ],
    reviews: [
      { author: 'طارق الصبري', rating: 5, text: 'شكلها أنيق جداً على اليد وبطاريتها ممتازة مقارنة بسعرها.' }
    ]
  },
  {
    id: 'ab-108',
    sku: 'AB-WT-OBS',
    name: 'ساعة ذكية كلاسيك أوبسيديان — إطار أسود مطفي وشاشة واضحة',
    shortDesc: 'واجهة مينيمال راقية للاستخدام الرسمي والرياضي مع أكثر من 100 وضع رياضي وإشعارات فورية.',
    category: 'watches',
    priceUSD: 39,
    oldPriceUSD: 58,
    rating: 4.8,
    reviewsCount: 276,
    soldCount: 1120,
    stock: 64,
    isFlashDeal: false,
    flashClaimedPct: 0,
    fastDelivery: true,
    featured: true,
    badge: 'الأكثر طلباً',
    image: './assets/images/prod-watch-obsidian.jpg',
    video: './assets/videos/watches-showcase.webm',
    variants: ['أسود أوبسيديان مطفي'],
    sizes: ['41mm', '45mm'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 39, label: 'قطعة مفرد' },
      { minQty: 5, unitPriceUSD: 31, label: 'جملة صغيرة (5+)' },
      { minQty: 25, unitPriceUSD: 24, label: 'جملة تجار (25+)' }
    ],
    specs: [
      { k: 'الشاشة', v: 'AMOLED Always-On عالية التباين' },
      { k: 'البطارية', v: 'حتى 8 أيام في الوضع القياسي' },
      { k: 'السوار', v: 'سيليكون طبي ناعم قابل للتبديل' }
    ],
    reviews: [
      { author: 'فهد الشميري', rating: 5, text: 'هادئة وأنيقة مع الثياب الرسمية والملابس اليومية.' }
    ]
  },
  {
    id: 'ab-109',
    sku: 'AB-WT-RYL',
    name: 'ساعة ذكية سبورت أزرق ملكي — نظام تتبع التمارين والمكالمات',
    shortDesc: 'سوار رياضي أزرق جذاب مقاوم للتعرق، شحن مغناطيسي سريع وتنبيهات رسائل الواتساب والمكالمات.',
    category: 'watches',
    priceUSD: 44,
    oldPriceUSD: 62,
    rating: 4.7,
    reviewsCount: 163,
    soldCount: 740,
    stock: 52,
    isFlashDeal: true,
    flashClaimedPct: 58,
    fastDelivery: true,
    featured: false,
    badge: 'خصم 29%',
    image: './assets/images/prod-watch-blue.jpg',
    video: './assets/videos/watches-showcase.webm',
    variants: ['أزرق ملكي رياضي'],
    sizes: ['45mm', '49mm'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 44, label: 'قطعة مفرد' },
      { minQty: 5, unitPriceUSD: 36, label: 'جملة صغيرة (5+)' },
      { minQty: 20, unitPriceUSD: 29, label: 'جملة تجار (20+)' }
    ],
    specs: [
      { k: 'الإشعارات', v: 'واتساب + مكالمات + جميع التطبيقات' },
      { k: 'اللياقة', v: 'تتبع السعرات والمسافة والنبض' },
      { k: 'الشاحن', v: 'قاعدة شحن مغناطيسية USB' }
    ],
    reviews: [
      { author: 'إبراهيم سيف', rating: 5, text: 'لونها الأزرق خرافي وواضحة تحت أشعة الشمس.' }
    ]
  },
  {
    id: 'ab-110',
    sku: 'AB-BND-3IN1',
    name: 'باقة التوفير الذكية 3 في 1 (هاتف + سماعات ANC + ساعة ذكية)',
    shortDesc: 'مجموعة متكاملة متناسقة بالأسود والأزرق الملكي توفر لك أكثر من 20% مقارنة بالشراء المنفصل.',
    category: 'bundles',
    priceUSD: 489,
    oldPriceUSD: 615,
    rating: 5.0,
    reviewsCount: 89,
    soldCount: 315,
    stock: 14,
    isFlashDeal: true,
    flashClaimedPct: 81,
    fastDelivery: true,
    featured: true,
    badge: 'وفر $126',
    image: './assets/images/prod-bundle-tech.jpg',
    video: './assets/videos/bundles-showcase.webm',
    variants: ['طقم أسود × أزرق ملكي', 'طقم أسود أوبسيديان'],
    sizes: ['باقة 256GB', 'باقة 512GB'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 489, label: 'طقم واحد' },
      { minQty: 3, unitPriceUSD: 455, label: 'جملة (3 أطقم+)' },
      { minQty: 8, unitPriceUSD: 425, label: 'موزعين (8 أطقم+)' }
    ],
    specs: [
      { k: 'محتويات الباقة', v: 'هاتف فلاجشيب + سماعات رأس ANC + ساعة ألترا' },
      { k: 'التغليف', v: 'صندوق هدايا محمي مناسب للإهداء' },
      { k: 'الشحن', v: 'شحن مجاني وأولوية تجهيز عبر واتساب' }
    ],
    reviews: [
      { author: 'عبدالله المنصوري', rating: 5, text: 'أخذتها هدية وكانت التشكيلة والتغليف فوق التوقع!' }
    ]
  },
  {
    id: 'ab-111',
    sku: 'AB-WS-BOX10',
    name: 'باقة تجهيز المحلات — كرتون جملة إلكترونيات وإكسسوارات (10 قطع)',
    shortDesc: 'مخصصة لأصحاب المتاجر والموزعين: تشكيلة متنوعة من الساعات والسماعات جاهزة للبيع بهامش ربح عالٍ.',
    category: 'wholesale',
    priceUSD: 290,
    oldPriceUSD: 420,
    rating: 4.9,
    reviewsCount: 74,
    soldCount: 195,
    stock: 28,
    isFlashDeal: false,
    flashClaimedPct: 0,
    fastDelivery: true,
    featured: true,
    badge: 'للتجار والجملة',
    image: './assets/images/prod-wholesale-pack.jpg',
    video: './assets/videos/bundles-showcase.webm',
    variants: ['تشكيلة مختلطة (5 سماعات + 5 ساعات)', 'تشكيلة ساعات (10 قطع)', 'تشكيلة سماعات (10 قطع)'],
    sizes: ['كرتون 10 قطع'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 290, label: 'كرتون (10 قطع)' },
      { minQty: 3, unitPriceUSD: 265, label: '3 كراتين (30 قطعة)' },
      { minQty: 10, unitPriceUSD: 235, label: 'موزع معتمد (10+)' }
    ],
    specs: [
      { k: 'المحتوى', v: '10 منتجات مغلفة وجاهزة للبيع المباشر' },
      { k: 'الشحن التجاري', v: 'تغليف مزدوج لحماية الكرتون في الشحن' },
      { k: 'التنسيق', v: 'تأكيد التشكيلة والألوان عبر واتساب قبل الشحن' }
    ],
    reviews: [
      { author: 'مؤسسة النجم للتجارة', rating: 5, text: 'ثالث طلبية جملة من الأبراج تيليكوم، أسعار منافسة وشحن آمن.' }
    ]
  },
  {
    id: 'ab-112',
    sku: 'AB-CS-ARM',
    name: 'حقيبة صلبة مقاومة للصدمات والماء لحفظ الإلكترونيات والسفر',
    shortDesc: 'هيكل بولي كربونات أبيض × أزرق مقوى بإسفنج داخلي لحماية السماعات والساعات والكاميرات أثناء السفر.',
    category: 'wholesale',
    priceUSD: 36,
    oldPriceUSD: 52,
    rating: 4.8,
    reviewsCount: 109,
    soldCount: 460,
    stock: 44,
    isFlashDeal: false,
    flashClaimedPct: 0,
    fastDelivery: true,
    featured: false,
    badge: 'ضمان الجودة',
    image: './assets/images/prod-travel-case.jpg',
    video: './assets/videos/bundles-showcase.webm',
    variants: ['أبيض × أزرق ملكي', 'أسود × أزرق'],
    sizes: ['مقاس متوسط', 'مقاس كبير'],
    moq: 1,
    wholesaleTiers: [
      { minQty: 1, unitPriceUSD: 36, label: 'قطعة مفرد' },
      { minQty: 5, unitPriceUSD: 29, label: 'جملة صغيرة (5+)' },
      { minQty: 20, unitPriceUSD: 23, label: 'جملة تجار (20+)' }
    ],
    specs: [
      { k: 'المادة', v: 'ABS مقوى ضد الكسر ورذاذ الماء' },
      { k: 'الداخل', v: 'إسفنج عالي الكثافة لحماية الأجهزة الحساسة' },
      { k: 'الأقفال', v: 'أقفال جانبية محكمة ومقبض مريح' }
    ],
    reviews: [
      { author: 'ريم الحكيمي', rating: 5, text: 'متينة وأنيقة جداً، تحمي أجهزتي في السفر تماماً.' }
    ]
  }
];
