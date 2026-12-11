import {
  ColorTone,
  DesignCategory,
  DesignerAdmin,
  DownloadAuditLog,
  OrderRecord,
  OrderStatus,
  TemplateItem,
} from '../types';

export const HERO_IMAGE =
  '/src/assets/images/hero_luxury_print_studio_1796984138335.jpg';

export const STUDIO_IMAGES = {
  whiteCard: '/src/assets/images/template_white_business_card_1796984152059.jpg',
  blackCard: '/src/assets/images/template_obsidian_business_card_1796984136820.jpg',
  packaging: '/src/assets/images/template_luxury_packaging_1796984293651.jpg',
  brochure: '/src/assets/images/template_editorial_brochure_1796984151635.jpg',
  menu: '/src/assets/images/template_restaurant_menu_1796984150288.jpg',
};

export function formatSYP(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ل.س`;
}

export const CATEGORY_META: Record<
  DesignCategory,
  { label: string; shortLabel: string; codePrefix: string; description: string }
> = {
  'business-cards': {
    label: 'بزنس كارت فاخر',
    shortLabel: 'بزنس كارت',
    codePrefix: 'BC',
    description: 'بطاقات أعمال قطنية، ختم ذهبي بارز، وحواف مطلية',
  },
  'brand-identity': {
    label: 'هوية بصرية ومطبوعات',
    shortLabel: 'هوية بصرية',
    codePrefix: 'ID',
    description: 'أوراق رسمية، أظرف، ملفات شركات ودليل هوية',
  },
  brochures: {
    label: 'بروشور وفلاير',
    shortLabel: 'بروشور',
    codePrefix: 'BR',
    description: 'مطويات معمارية وكتالوجات تعريفية على ورق فني',
  },
  packaging: {
    label: 'علب وتغليف فاخر',
    shortLabel: 'تغليف فاخر',
    codePrefix: 'PK',
    description: 'علب صلبة وأكياس قماشية مدموغة برقائق معدنية',
  },
  menus: {
    label: 'قوائم طعام ومنيو',
    shortLabel: 'منيو مطاعم',
    codePrefix: 'MN',
    description: 'قوائم مطاعم فاخرة بتجليد كتان وجلد محفور',
  },
  invitations: {
    label: 'دعوات وكروت مناسبات',
    shortLabel: 'دعوات فاخرة',
    codePrefix: 'IN',
    description: 'دعوات رسمية وبطاقات شكر بتقنية الحفر الغائر',
  },
};

export const COLOR_META: Record<
  ColorTone,
  { label: string; hex: string; borderHex: string; textOnBg: string }
> = {
  white: {
    label: 'أبيض قطني',
    hex: '#FFFFFF',
    borderHex: '#D6D3CB',
    textOnBg: '#141517',
  },
  black: {
    label: 'أسود فحمي',
    hex: '#16171A',
    borderHex: '#16171A',
    textOnBg: '#FFFFFF',
  },
  navy: {
    label: 'كحلي ملكي',
    hex: '#192A46',
    borderHex: '#192A46',
    textOnBg: '#FFFFFF',
  },
  emerald: {
    label: 'أخضر زمردي',
    hex: '#154434',
    borderHex: '#154434',
    textOnBg: '#FFFFFF',
  },
  gold: {
    label: 'رملي وذهبي',
    hex: '#C4A472',
    borderHex: '#B2905C',
    textOnBg: '#141517',
  },
  burgundy: {
    label: 'عنابي كلاسيكي',
    hex: '#5D1E2A',
    borderHex: '#5D1E2A',
    textOnBg: '#FFFFFF',
  },
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; textColor: string; bgTint: string }
> = {
  open_pool: {
    label: 'متاح لاستلام المصممين',
    textColor: 'text-[#5B5D63]',
    bgTint: 'bg-[#F1EFEA]',
  },
  assigned: {
    label: 'مُسند لمصمم بكود محصور',
    textColor: 'text-[#192A46]',
    bgTint: 'bg-[#EBF0F7]',
  },
  in_progress: {
    label: 'قيد التنفيذ الفني',
    textColor: 'text-[#7B5B2F]',
    bgTint: 'bg-[#F7F1E6]',
  },
  awaiting_client: {
    label: 'بانتظار معاينة الزبون',
    textColor: 'text-[#0F5132]',
    bgTint: 'bg-[#EAF5EF]',
  },
  revision_requested: {
    label: 'مطلوب تعديل من الزبون',
    textColor: 'text-[#9A3412]',
    bgTint: 'bg-[#FDF0EB]',
  },
  approved: {
    label: 'معتمد للطباعة النهائية',
    textColor: 'text-[#15803D]',
    bgTint: 'bg-[#E9F7EE]',
  },
};

export const INITIAL_TEMPLATES: TemplateItem[] = [
  {
    id: 'tpl-bc-white-01',
    code: 'BC-101',
    title: 'بزنس كارت قطني أبيض — حفر غائر وحواف مذهّبة',
    subtitle: 'تصميم تنفيذي فائق النقاء على ورق قطني إيطالي مع تقليم ذهبي على الحواف',
    category: 'business-cards',
    color: 'white',
    paperSpec: 'ورق قطني فاخر 600 غرام',
    finish: 'حفر غائر أعمى + حواف مطلية بالذهب',
    dimensions: '90 × 50 مم',
    sourceFileName: 'BC-101_WhiteCotton_Letterpress.ai',
    clientPrice: 650000,
    designerPayout: 175000,
    imageUrl: STUDIO_IMAGES.whiteCard,
    specimenStyle: 'cotton-letterpress',
    featured: true,
  },
  {
    id: 'tpl-bc-white-02',
    code: 'BC-104',
    title: 'بزنس كارت أبيض معماري — توازن شبكي نظيف',
    subtitle: 'خطوط هندسية دقيقة ومساحات بيضاء واسعة لمكاتب العمارة والاستشارات',
    category: 'business-cards',
    color: 'white',
    paperSpec: 'ورق ألبستر مطفي 450 غرام',
    finish: 'طباعة أوفست حبر فحمي + ختم حراري ناعم',
    dimensions: '85 × 55 مم',
    sourceFileName: 'BC-104_WhiteArch_Grid.ai',
    clientPrice: 520000,
    designerPayout: 140000,
    specimenStyle: 'cotton-letterpress',
    featured: true,
  },
  {
    id: 'tpl-bc-white-03',
    code: 'BC-109',
    title: 'بزنس كارت أبيض لؤلؤي — إطار كلاسيكي بارز',
    subtitle: 'إطار مزدوج نافر مع شعار متوسط للعيادات الفاخرة ودور الأزياء',
    category: 'business-cards',
    color: 'white',
    paperSpec: 'ورق كتان أبيض ناصع 500 غرام',
    finish: 'بروز نافر + سبوت يوفي ناعم',
    dimensions: '90 × 50 مم',
    sourceFileName: 'BC-109_WhiteLinen_Emboss.ai',
    clientPrice: 590000,
    designerPayout: 160000,
    specimenStyle: 'crest-invitation',
  },
  {
    id: 'tpl-bc-black-01',
    code: 'BC-201',
    title: 'بزنس كارت أسود مخملي — رقائق ذهب شامبين',
    subtitle: 'سطح مخملي داكن بختم حراري ذهبي وحواف معدنية مصقولة لكبار الشخصيات',
    category: 'business-cards',
    color: 'black',
    paperSpec: 'كرتون أسود مصبوغ باللب 600 غرام',
    finish: 'سلوفان مخملي + ختم حراري ذهبي',
    dimensions: '90 × 50 مم',
    sourceFileName: 'BC-201_ObsidianGold_Foil.ai',
    clientPrice: 780000,
    designerPayout: 210000,
    imageUrl: STUDIO_IMAGES.blackCard,
    specimenStyle: 'foil-dark',
    featured: true,
  },
  {
    id: 'tpl-bc-navy-01',
    code: 'BC-215',
    title: 'بزنس كارت كحلي ملكي — لمسة نحاسية',
    subtitle: 'كحلي عميق متزن للشركات القانونية والتمويل والاستثمار العقاري',
    category: 'business-cards',
    color: 'navy',
    paperSpec: 'ورق كحلي أوروبي 540 غرام',
    finish: 'ختم نحاسي دافئ + طباعة مزدوجة الوجه',
    dimensions: '85 × 55 مم',
    sourceFileName: 'BC-215_RoyalNavy_Copper.ai',
    clientPrice: 700000,
    designerPayout: 190000,
    specimenStyle: 'foil-dark',
  },
  {
    id: 'tpl-pk-navy-01',
    code: 'PK-301',
    title: 'طقم علبة وكيس تغليف — كحلي وعاجي بختم ذهبي',
    subtitle: 'علبة صلبة بغطاء كتان كحلي وكيس هدايا فاخر بحبل مجدول للعلامات الراقية',
    category: 'packaging',
    color: 'navy',
    paperSpec: 'كرتون صلب 1200 غرام ملبّس بكتان فاخر',
    finish: 'ختم ذهبي بارز + حبل قطني مزدوج',
    dimensions: '240 × 180 × 90 مم',
    sourceFileName: 'PK-301_RigidBox_Diecut.ai',
    clientPrice: 2400000,
    designerPayout: 650000,
    imageUrl: STUDIO_IMAGES.packaging,
    specimenStyle: 'rigid-box',
    featured: true,
  },
  {
    id: 'tpl-pk-white-01',
    code: 'PK-308',
    title: 'علبة عطور بيضاء نقية — إغلاق مغناطيسي',
    subtitle: 'تصميم بسيط للعلامات التجميلية والعطور الفاخرة بحفر بارز نظيف',
    category: 'packaging',
    color: 'white',
    paperSpec: 'كرتون أبيض مطفي 1000 غرام',
    finish: 'إغلاق مغناطيسي مخفي + حفر غائر',
    dimensions: '140 × 140 × 65 مم',
    sourceFileName: 'PK-308_WhitePerfume_Box.ai',
    clientPrice: 1950000,
    designerPayout: 550000,
    specimenStyle: 'rigid-box',
  },
  {
    id: 'tpl-br-white-01',
    code: 'BR-401',
    title: 'كتالوج وبروشور معماري — ورق فني غير لامع',
    subtitle: 'شبكة تحريرية فاخرة لمشاريع التطوير العقاري والعمارة الداخلية',
    category: 'brochures',
    color: 'white',
    paperSpec: 'ورق فني غير لامع 250 غرام / داخلي 170 غرام',
    finish: 'تجليد خيط مكشوف + تكسير دقيق',
    dimensions: 'A4 مفتوح / مطوي ثلاثي',
    sourceFileName: 'BR-401_ArchPortfolio_InDesign.indd',
    clientPrice: 1750000,
    designerPayout: 500000,
    imageUrl: STUDIO_IMAGES.brochure,
    specimenStyle: 'editorial-fold',
    featured: true,
  },
  {
    id: 'tpl-mn-emerald-01',
    code: 'MN-501',
    title: 'قائمة طعام مطعم فاخر — كتان زمردي وإطار ذهبي',
    subtitle: 'تجليد كتان زمردي فاخر محفور بالذهب مع بطاقة طاولة مطابقة',
    category: 'menus',
    color: 'emerald',
    paperSpec: 'غلاف كتان زمردي + أوراق قطنية 220 غرام',
    finish: 'ختم حراري ذهبي + زوايا معدنية',
    dimensions: '210 × 297 مم',
    sourceFileName: 'MN-501_EmeraldDining_Menu.indd',
    clientPrice: 2150000,
    designerPayout: 600000,
    imageUrl: STUDIO_IMAGES.menu,
    specimenStyle: 'linen-menu',
    featured: true,
  },
  {
    id: 'tpl-id-gold-01',
    code: 'ID-601',
    title: 'مجموعة هوية بصرية متكاملة — ورق رملي ومطبوعات رسمية',
    subtitle: 'ورق مراسلات، أظرف رسمية، فولدر عروض، وبطاقة تعريف موحدة',
    category: 'brand-identity',
    color: 'gold',
    paperSpec: 'ورق طبيعي دافئ 120–350 غرام',
    finish: 'طباعة بانتون مخصصة + ختم نحاسي',
    dimensions: 'حزمة A4 + DL + كارت',
    sourceFileName: 'ID-601_SandstoneIdentity_Suite.ai',
    clientPrice: 3200000,
    designerPayout: 950000,
    specimenStyle: 'editorial-fold',
  },
  {
    id: 'tpl-in-burgundy-01',
    code: 'IN-701',
    title: 'بطاقة دعوة رسمية — عنابي كلاسيكي وظرف مبطّن',
    subtitle: 'دعوة فاخرة لحفلات الافتتاح والمناسبات الخاصة بحفر ذهبي رفيع',
    category: 'invitations',
    color: 'burgundy',
    paperSpec: 'كرتون عنابي قطني 500 غرام',
    finish: 'ختم ذهبي حراري + بطانة ظرف داخلية',
    dimensions: '130 × 180 مم',
    sourceFileName: 'IN-701_BurgundyGala_Invite.ai',
    clientPrice: 1150000,
    designerPayout: 325000,
    specimenStyle: 'crest-invitation',
  },
  {
    id: 'tpl-in-white-01',
    code: 'IN-705',
    title: 'بطاقة دعوة بيضاء ملكية — حفر غائر ناعم',
    subtitle: 'بساطة راقية على ورق قطني سميك مع شعار مونوغرام متوسط',
    category: 'invitations',
    color: 'white',
    paperSpec: 'ورق قطني 600 غرام حواف مقصوصة يدوياً',
    finish: 'حفر أعمى + خط ذهبي خفيف',
    dimensions: '140 × 190 مم',
    sourceFileName: 'IN-705_WhiteMonogram_Invite.ai',
    clientPrice: 1050000,
    designerPayout: 300000,
    specimenStyle: 'crest-invitation',
  },
];

export const INITIAL_DESIGNERS: DesignerAdmin[] = [
  {
    id: 'des-sara',
    name: 'سارة المنصور',
    specialty: 'بزنس كارت ودعوات فاخرة',
    initials: 'سم',
    allowedCategories: ['business-cards', 'invitations'],
    status: 'active',
    joinedAt: '2026-03-14',
    completedCount: 42,
    baseEarned: 7350000,
  },
  {
    id: 'des-karim',
    name: 'كريم الحسن',
    specialty: 'تغليف فاخر وبروشورات معمارية',
    initials: 'كح',
    allowedCategories: ['packaging', 'brochures'],
    status: 'active',
    joinedAt: '2026-05-02',
    completedCount: 29,
    baseEarned: 14200000,
  },
  {
    id: 'des-laith',
    name: 'ليث الدمشقي',
    specialty: 'هوية بصرية وقوائم مطاعم',
    initials: 'لد',
    allowedCategories: ['brand-identity', 'menus'],
    status: 'active',
    joinedAt: '2026-01-20',
    completedCount: 35,
    baseEarned: 19800000,
  },
  {
    id: 'des-reem',
    name: 'ريم العلي',
    specialty: 'بزنس كارت وهوية بصرية',
    initials: 'رع',
    allowedCategories: ['business-cards'],
    status: 'suspended',
    suspensionReason: 'مخالفة سياسة عدم التواصل المباشر مع الزبون — تم إبطال جميع الأكواد',
    joinedAt: '2026-06-11',
    completedCount: 7,
    baseEarned: 1120000,
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ord-1041',
    orderNumber: 'ORD-26-1041',
    clientName: 'مكتب المعمار للتطوير العقاري',
    clientWhatsapp: '963944123456',
    category: 'business-cards',
    templateId: 'tpl-bc-white-01',
    templateTitle: 'بزنس كارت قطني أبيض — حفر غائر وحواف مذهّبة',
    colorTone: 'white',
    brief: 'المطلوب تصميم كرت أبيض قطني نظيف للمدير التنفيذي مع إبراز الشعار في المنتصف وتنسيق عربي وإنجليزي متوازن.',
    printTextDetails: 'المهندس طارق النعيمي · الشريك المؤسس · مكتب المعمار · أبو رمانة، دمشق',
    clientPrice: 650000,
    designerPayout: 175000,
    status: 'awaiting_client',
    assignedDesignerId: 'des-sara',
    scopedDownloadCode: 'PR-BC-4108',
    codeRevoked: false,
    clientPortalToken: 'CL-1041-WHT',
    whatsappSentAt: '2026-12-10 16:40',
    proofs: [
      {
        version: 1,
        imageUrl: STUDIO_IMAGES.whiteCard,
        uploadedAt: '2026-12-10 16:25',
        uploadedByDesignerId: 'des-sara',
        designerNotes: 'تم تجهيز البروفة بدقة طباعة 300 DPI مع طبقة الحفر الغائر وتحديد حواف الطلاء الذهبي.',
      },
    ],
    revisions: [],
    createdAt: '2026-12-09',
    updatedAt: '2026-12-10 16:40',
    deadline: '2026-12-12',
  },
  {
    id: 'ord-1042',
    orderNumber: 'ORD-26-1042',
    clientName: 'دار أوريوم للمجوهرات',
    clientWhatsapp: '963933550192',
    category: 'business-cards',
    templateId: 'tpl-bc-black-01',
    templateTitle: 'بزنس كارت أسود مخملي — رقائق ذهب شامبين',
    colorTone: 'black',
    brief: 'بطاقة كبار الشخصيات بلون أسود مخملي وختم حراري ذهبي مع إضافة رمز QR للمعرض في الخلف.',
    printTextDetails: 'دار أوريوم للمجوهرات · قسم العملاء الخاص · الشعلان، دمشق',
    clientPrice: 780000,
    designerPayout: 210000,
    status: 'revision_requested',
    assignedDesignerId: 'des-sara',
    scopedDownloadCode: 'PR-BC-7720',
    codeRevoked: false,
    clientPortalToken: 'CL-1042-BLK',
    whatsappSentAt: '2026-12-10 11:15',
    proofs: [
      {
        version: 1,
        imageUrl: STUDIO_IMAGES.blackCard,
        uploadedAt: '2026-12-10 11:00',
        uploadedByDesignerId: 'des-sara',
        designerNotes: 'النسخة الأولى بالختم الذهبي وإطار الزوايا الهندسية.',
      },
    ],
    revisions: [
      {
        id: 'rev-1',
        createdAt: '2026-12-10 18:10',
        areas: ['تعديل الخط أو المحاذاة', 'تعديل النص / البيانات'],
        message: 'التصميم جميل جداً، نرجو تكبير اسم الدار بنسبة 15% وتخفيف سماكة الإطار الجانبي قليلاً.',
        resolved: false,
      },
    ],
    createdAt: '2026-12-08',
    updatedAt: '2026-12-10 18:10',
    deadline: '2026-12-12',
  },
  {
    id: 'ord-1043',
    orderNumber: 'ORD-26-1043',
    clientName: 'مطعم أورا الشامي',
    clientWhatsapp: '963955112233',
    category: 'menus',
    templateId: 'tpl-mn-emerald-01',
    templateTitle: 'قائمة طعام مطعم فاخر — كتان زمردي وإطار ذهبي',
    colorTone: 'emerald',
    brief: 'غلاف منيو رئيسي باللون الأخضر الزمردي مع إطار ذهبي كلاسيكي وبطاقة ترحيب للطاولة.',
    printTextDetails: 'مطعم أورا · المطبخ المتوسطي المعاصر · باب توما، دمشق',
    clientPrice: 2150000,
    designerPayout: 600000,
    status: 'approved',
    assignedDesignerId: 'des-laith',
    scopedDownloadCode: 'PR-MN-3391',
    codeRevoked: false,
    clientPortalToken: 'CL-1043-EMR',
    whatsappSentAt: '2026-12-09 14:20',
    proofs: [
      {
        version: 1,
        imageUrl: STUDIO_IMAGES.menu,
        uploadedAt: '2026-12-09 14:00',
        uploadedByDesignerId: 'des-laith',
        designerNotes: 'تم ضبط أبعاد التجليد الكتاني وطبقة الختم الذهبي.',
      },
    ],
    revisions: [],
    createdAt: '2026-12-07',
    updatedAt: '2026-12-09 20:05',
    deadline: '2026-12-10',
  },
  {
    id: 'ord-1044',
    orderNumber: 'ORD-26-1044',
    clientName: 'بيت العود والعطور — حلب',
    clientWhatsapp: '963966998877',
    category: 'packaging',
    templateId: 'tpl-pk-navy-01',
    templateTitle: 'طقم علبة وكيس تغليف — كحلي وعاجي بختم ذهبي',
    colorTone: 'navy',
    brief: 'تطبيق شعار البوتيك على العلبة الصلبة والكيس المرافق مع مراعاة خطوط القص والطي بدقة.',
    printTextDetails: 'بيت العود للعطور النادرة · إصدار الياسمين الدمشقي · حلب',
    clientPrice: 2400000,
    designerPayout: 650000,
    status: 'open_pool',
    scopedDownloadCode: 'PR-PK-5514',
    codeRevoked: false,
    clientPortalToken: 'CL-1044-NVY',
    proofs: [],
    revisions: [],
    createdAt: '2026-12-11',
    updatedAt: '2026-12-11 09:00',
    deadline: '2026-12-15',
  },
  {
    id: 'ord-1045',
    orderNumber: 'ORD-26-1045',
    clientName: 'عيادة نضارة التخصصية',
    clientWhatsapp: '963988776655',
    category: 'business-cards',
    templateId: 'tpl-bc-white-02',
    templateTitle: 'بزنس كارت أبيض معماري — توازن شبكي نظيف',
    colorTone: 'white',
    brief: 'كرت أبيض أنيق وهادئ للعيادة مع ترك مساحة بيضاء مريحة وخط عربي واضح.',
    printTextDetails: 'د. رنا الشهابي · استشارية الجلدية والتجميل · المالكي، دمشق',
    clientPrice: 520000,
    designerPayout: 140000,
    status: 'open_pool',
    scopedDownloadCode: 'PR-BC-6602',
    codeRevoked: false,
    clientPortalToken: 'CL-1045-WHT',
    proofs: [],
    revisions: [],
    createdAt: '2026-12-11',
    updatedAt: '2026-12-11 10:15',
    deadline: '2026-12-14',
  },
  {
    id: 'ord-1046',
    orderNumber: 'ORD-26-1046',
    clientName: 'مجموعة آركس للهندسة والمقاولات',
    clientWhatsapp: '963991443322',
    category: 'brochures',
    templateId: 'tpl-br-white-01',
    templateTitle: 'كتالوج وبروشور معماري — ورق فني غير لامع',
    colorTone: 'white',
    brief: 'تجهيز بروشور تعريفي لمشروع فلل سكنية فاخرة من 8 صفحات بتنسيق شبكي معماري.',
    printTextDetails: 'آركس للهندسة · مشروع الروابي السكني · اللاذقية',
    clientPrice: 1750000,
    designerPayout: 500000,
    status: 'assigned',
    assignedDesignerId: 'des-karim',
    scopedDownloadCode: 'PR-BR-9023',
    codeRevoked: false,
    clientPortalToken: 'CL-1046-BRW',
    proofs: [],
    revisions: [],
    createdAt: '2026-12-10',
    updatedAt: '2026-12-11 08:30',
    deadline: '2026-12-16',
  },
];

export const INITIAL_AUDIT_LOGS: DownloadAuditLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-12-10 15:10',
    actorRole: 'designer',
    actorName: 'سارة المنصور',
    templateTitle: 'بزنس كارت قطني أبيض — حفر غائر وحواف مذهّبة',
    category: 'business-cards',
    codeUsed: 'PR-BC-4108',
    status: 'allowed',
    reason: 'تم التحقق من الكود المحصور وصلاحية قسم بزنس كارت',
  },
  {
    id: 'log-2',
    timestamp: '2026-12-10 13:45',
    actorRole: 'designer',
    actorName: 'ريم العلي',
    templateTitle: 'طقم علبة وكيس تغليف — كحلي وعاجي بختم ذهبي',
    category: 'packaging',
    codeUsed: 'بدون كود مصرح',
    status: 'blocked',
    reason: 'محاولة تحميل خارج الصلاحية (المصمم غير مخوّل لقسم التغليف)',
  },
  {
    id: 'log-3',
    timestamp: '2026-12-10 10:20',
    actorRole: 'super_admin',
    actorName: 'الإدارة الرئيسية',
    templateTitle: 'قائمة طعام مطعم فاخر — كتان زمردي وإطار ذهبي',
    category: 'menus',
    status: 'allowed',
    reason: 'صلاحية أدمن رئيسي كاملة — تحميل مباشر للطباعة',
  },
];

export function generateScopedCode(category: DesignCategory): string {
  const prefix = CATEGORY_META[category].codePrefix;
  const num = Math.floor(1000 + Math.random() * 8999);
  return `PR-${prefix}-${num}`;
}

export function generateClientToken(orderSeq: number): string {
  const suffix = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `CL-${orderSeq}-${suffix}`;
}

export function getAppBaseUrl(): string {
  if (typeof window === 'undefined') return 'https://print-studio.sy';
  return `${window.location.origin}${window.location.pathname}`;
}

export function buildDirectCatalogUrl(
  category: DesignCategory | 'all',
  color: ColorTone | 'all',
  templateId?: string
): string {
  const params = new URLSearchParams();
  params.set('view', 'catalog');
  if (category !== 'all') params.set('category', category);
  if (color !== 'all') params.set('color', color);
  if (templateId) params.set('template', templateId);
  return `${getAppBaseUrl()}?${params.toString()}`;
}

export function buildDesignerCodeUrl(code: string): string {
  const params = new URLSearchParams();
  params.set('view', 'designer');
  params.set('code', code);
  return `${getAppBaseUrl()}?${params.toString()}`;
}

export function buildClientPortalUrl(token: string): string {
  const params = new URLSearchParams();
  params.set('view', 'client');
  params.set('token', token);
  return `${getAppBaseUrl()}?${params.toString()}`;
}

export function buildWhatsAppDeliveryMessage(
  order: OrderRecord,
  brandName: string
): string {
  const portalUrl = buildClientPortalUrl(order.clientPortalToken);
  return [
    `مرحباً ${order.clientName}،`,
    `يسعدنا في *${brandName}* إبلاغكم بأن بروفة التصميم الخاص بطلبكم رقم (${order.orderNumber}) أصبحت جاهزة للمعاينة.`,
    ``,
    `• التصميم: ${order.templateTitle}`,
    `• رابط المعاينة والاعتماد أو طلب التعديلات:`,
    portalUrl,
    ``,
    `يرجى مراجعة البروفة عبر الرابط أعلاه لاعتمادها للطباعة أو تسجيل أي تعديلات مطلوبة.`,
  ].join('\n');
}

export function buildWhatsAppHref(order: OrderRecord, brandName: string): string {
  const cleanPhone = order.clientWhatsapp.replace(/[^\d]/g, '');
  const text = encodeURIComponent(buildWhatsAppDeliveryMessage(order, brandName));
  return `https://wa.me/${cleanPhone}?text=${text}`;
}

export function triggerSourceFileDownload(
  template: TemplateItem,
  brandName: string,
  orderCode?: string
): void {
  const specContent = [
    '====================================================',
    `${brandName} — حزمة ملف القالب الطباعي`,
    '====================================================',
    `رمز القالب: ${template.code}`,
    `اسم التصميم: ${template.title}`,
    `التصنيف: ${CATEGORY_META[template.category].label}`,
    `اللون: ${COLOR_META[template.color].label}`,
    `مواصفات الورق: ${template.paperSpec}`,
    `التشطيب النهائي: ${template.finish}`,
    `الأبعاد: ${template.dimensions}`,
    `ملف المصدر: ${template.sourceFileName}`,
    orderCode ? `كود التصريح المستخدم: ${orderCode}` : 'صلاحية التحميل: إدارة رئيسية (وصول كامل)',
    `وقت التصدير: ${new Date().toLocaleString('ar-SY')}`,
    '====================================================',
    'تنبيه: ملف خاص بعمل المطبعة — يُمنع تداوله أو التواصل المباشر مع الزبون خارج المنصة.',
  ].join('\n');

  const blob = new Blob([specContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${template.code}_print_package.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
