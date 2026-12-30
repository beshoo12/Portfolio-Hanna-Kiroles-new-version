// Single source of truth for the publication's identity, sections and integrations.

/** Production origin: canonical addresses, sitemap, RSS and structured data. The host without www redirects here. SITE_URL overrides it. */
export const SITE_URL = process.env.SITE_URL || 'https://www.math-teacher-kw.com';

export const site = {
  name: 'المحاسبة ببساطة',
  nameEn: 'Accounting Made Easy',
  tagline: 'نفهم الأرقام، ونقرأ ما وراءها.',
  description:
    'مدونة عربية مستقلة في المحاسبة، تسندها الرياضيات: شروحات تبدأ من السبب قبل القاعدة، وقيود وقوائم محلولة بأرقام كاملة، وأدلة للمذاكرة والاختبارات.',
  locale: 'ar_KW',
};

/**
 * The publication's only contact number. Change it here and every link on the site follows:
 * src/lib/whatsapp.ts builds the links, scripts/verify.mjs rejects any other number.
 */
export const whatsapp = {
  number: '96565851296',
  display: '+965 6585 1296',
  messages: {
    general: 'مرحبًا، أود الاستفسار عن أحد الموضوعات التعليمية المنشورة في مدونة المحاسبة ببساطة.',
    section: 'مرحبًا، أود الاستفسار عن أحد موضوعات قسم «[القسم]» في مدونة المحاسبة ببساطة.',
    article: 'مرحبًا، أود الاستفسار عن موضوع «[الموضوع]» من مدونة المحاسبة ببساطة.',
  },
};

const env = import.meta.env ?? {};
/** Shown only when set. Use an address that belongs to the publication, not to a person. */
export const contactEmail = env.PUBLIC_CONTACT_EMAIL || '';
export const gaId = env.PUBLIC_GA_ID || '';
export const googleVerification = env.PUBLIC_GOOGLE_SITE_VERIFICATION || '';

/** The day the blog went public. Articles added earlier could not be read before it, so it is their publication date. */
export const launchDate = new Date('2026-12-31');

export const PAGE_SIZE = 12;

/** The seventh link, «تواصل معنا», opens WhatsApp and is written in Navbar.astro. */
export const nav = [
  { href: '/', label: 'الرئيسية' },
  { href: '/blog/', label: 'المقالات' },
  { href: '/accounting/', label: 'المحاسبة' },
  { href: '/category/mathematics/', label: 'الرياضيات' },
  { href: '/category/guides/', label: 'الأدلة التعليمية' },
  { href: '/about/', label: 'من نحن' },
];

/** `field` decides the WhatsApp message and, for accounting, membership of the /accounting/ page. */
export const categories = {
  'accounting-principles': {
    field: 'accounting',
    label: 'مبادئ المحاسبة',
    title: 'مبادئ المحاسبة',
    description: 'الأساس الذي يُبنى عليه كل ما بعده: ما المحاسبة، ومعادلتها، والمدين والدائن، وأساس الاستحقاق، ومن يضع المعايير الدولية.',
  },
  'financial-accounting': {
    field: 'accounting',
    label: 'المحاسبة المالية',
    title: 'المحاسبة المالية: القيود والتسويات والأصول',
    description: 'من القيد إلى ميزان المراجعة والتسويات والإقفال، ثم المخزون والإهلاك والذمم والبنك، بقيود متوازنة وأرقام تتبعها سطرًا بسطر.',
  },
  'financial-analysis': {
    field: 'accounting',
    label: 'القوائم والتحليل المالي',
    title: 'القوائم المالية وتحليلها',
    description: 'كيف تُعد قائمة الدخل والمركز المالي والتدفقات النقدية وحقوق الملكية، وكيف ترتبط ببعضها، وماذا تقول نسبها عن المنشأة.',
  },
  'cost-management': {
    field: 'accounting',
    label: 'التكاليف والمحاسبة الإدارية',
    title: 'محاسبة التكاليف والمحاسبة الإدارية',
    description: 'تكلفة الوحدة، وهامش المساهمة، ونقطة التعادل، والموازنات، والتكاليف المعيارية، والأرقام التي تدخل في القرار والتي لا تدخل.',
  },
  mathematics: {
    field: 'mathematics',
    label: 'الرياضيات',
    title: 'شرح الرياضيات',
    description: 'من الكسور والأعداد السالبة إلى النهايات والتكامل: كل موضوع يبدأ بالفكرة، ثم القاعدة وسببها، ثم أمثلة محلولة وتدريبات بإجاباتها.',
  },
  statistics: {
    field: 'mathematics',
    label: 'الإحصاء والاحتمالات',
    title: 'الإحصاء والاحتمالات',
    description: 'المتوسط والتشتت والتوزيع الطبيعي والاحتمالات والعد، وكيف تقرأ رسمًا بيانيًا دون أن يخدعك.',
  },
  'exam-prep': {
    field: 'general',
    label: 'المراجعات والاختبارات',
    title: 'المراجعات والاستعداد للاختبارات',
    description: 'خطط مراجعة عملية للمحاسبة والرياضيات، وأخطاء تكلّف الطالب درجات، وطرق للتعامل مع الوقت والأسئلة داخل الاختبار.',
  },
  guides: {
    field: 'general',
    label: 'الأدلة والمراجع',
    title: 'أدلة عملية ومراجع للرجوع السريع',
    description: 'أوراق قوانين وقواميس مصطلحات، وExcel للمحاسبين، وحساب المعدل، وطرق مذاكرة تثبت، ترجع إليها وقت الحاجة.',
  },
};
