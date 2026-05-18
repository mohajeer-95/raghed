import type {LegalDocumentSection, LegalLocale} from './types';

const PRIVACY_EN: LegalDocumentSection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    paragraphs: [
      'This Privacy Policy explains how Ragheed collects, uses, stores, and protects customer information.',
    ],
  },
  {
    id: 'collect',
    title: 'Information We Collect',
    paragraphs: [
      'We may collect:',
      'Full name',
      'Phone number',
      'Delivery address',
      'GPS location',
      'Device information',
      'Order history',
      'Payment transaction references',
    ],
  },
  {
    id: 'how-collected',
    title: 'How Information Is Collected',
    paragraphs: [
      'Information is collected when:',
      'Registering an account',
      'Placing orders',
      'Using the application',
      'Contacting customer support',
    ],
  },
  {
    id: 'use',
    title: 'Use of Personal Information',
    paragraphs: [
      'Information is used to:',
      'Process orders',
      'Deliver products',
      'Improve services',
      'Send notifications',
      'Provide customer support',
      'Prevent fraud',
    ],
  },
  {
    id: 'cards',
    title: 'Card Payment Information',
    paragraphs: [
      'Ragheed does not store, sell, share, rent, or lease any credit/debit card details or personally identifiable information.',
      'Credit/debit card details are not passed to third parties except secure payment gateway providers for transaction processing.',
    ],
  },
  {
    id: 'third-party',
    title: 'Third-Party Services',
    paragraphs: [
      'The application may contain third-party services or links. Ragheed is not responsible for the privacy practices of external websites or providers.',
    ],
  },
  {
    id: 'security',
    title: 'Data Security',
    paragraphs: [
      'Reasonable security measures are implemented to protect customer information from unauthorized access or misuse.',
    ],
  },
  {
    id: 'retention',
    title: 'Data Retention',
    paragraphs: [
      'Customer data is retained only as long as necessary for operational, legal, or security purposes.',
    ],
  },
  {
    id: 'rights',
    title: 'User Rights',
    paragraphs: [
      'Users may request correction or deletion of personal information where legally applicable.',
    ],
  },
  {
    id: 'children',
    title: "Children's Privacy",
    paragraphs: [
      'The application is intended for adults only and not for individuals under 18 years old.',
    ],
  },
  {
    id: 'cookies',
    title: 'Cookies & Tracking',
    paragraphs: [
      'The application may use analytics and tracking technologies to improve user experience and application performance.',
    ],
  },
  {
    id: 'updates',
    title: 'Policy Updates',
    paragraphs: [
      'Customers are encouraged to review this Privacy Policy periodically for updates.',
    ],
  },
  {
    id: 'contact',
    title: 'Contact Information',
    paragraphs: [
      'Email: rag33eed@gmail.com',
      'Phone: +966 56 655 6638',
    ],
  },
];

const PRIVACY_AR: LegalDocumentSection[] = [
  {
    id: 'introduction',
    title: 'المقدمة',
    paragraphs: [
      'توضح سياسة الخصوصية هذه كيفية قيام رغيد بجمع واستخدام وحماية معلومات المستخدمين.',
    ],
  },
  {
    id: 'collect',
    title: 'المعلومات التي نقوم بجمعها',
    paragraphs: [
      'قد نقوم بجمع:',
      'الاسم الكامل',
      'رقم الهاتف',
      'عنوان التوصيل',
      'الموقع الجغرافي',
      'معلومات الجهاز',
      'سجل الطلبات',
      'بيانات العمليات المالية المرجعية',
    ],
  },
  {
    id: 'how-collected',
    title: 'كيفية جمع المعلومات',
    paragraphs: [
      'يتم جمع المعلومات عند:',
      'إنشاء الحساب',
      'تنفيذ الطلبات',
      'استخدام التطبيق',
      'التواصل مع خدمة العملاء',
    ],
  },
  {
    id: 'use',
    title: 'استخدام المعلومات الشخصية',
    paragraphs: [
      'يتم استخدام البيانات من أجل:',
      'تنفيذ الطلبات',
      'توصيل المنتجات',
      'تحسين الخدمات',
      'إرسال الإشعارات',
      'تقديم الدعم الفني',
      'منع الاحتيال',
    ],
  },
  {
    id: 'cards',
    title: 'بيانات البطاقات البنكية',
    paragraphs: [
      'لا يقوم رغيد بتخزين أو بيع أو مشاركة أو تأجير بيانات بطاقات الائتمان/الخصم أو أي معلومات تعريف شخصية.',
      'ولا يتم تمرير بيانات البطاقات لأي أطراف خارجية باستثناء مزودي خدمات الدفع المعتمدين لإتمام العمليات المالية.',
    ],
  },
  {
    id: 'third-party',
    title: 'خدمات وروابط الجهات الخارجية',
    paragraphs: [
      'قد يحتوي التطبيق على روابط أو خدمات خارجية، ولا يتحمل رغيد مسؤولية سياسات الخصوصية الخاصة بها.',
    ],
  },
  {
    id: 'security',
    title: 'أمن البيانات',
    paragraphs: [
      'يتم تطبيق إجراءات أمنية مناسبة لحماية بيانات المستخدمين من الوصول غير المصرح به أو سوء الاستخدام.',
    ],
  },
  {
    id: 'retention',
    title: 'مدة الاحتفاظ بالبيانات',
    paragraphs: [
      'يتم الاحتفاظ بالبيانات فقط للمدة اللازمة لتقديم الخدمات أو الالتزامات القانونية.',
    ],
  },
  {
    id: 'rights',
    title: 'حقوق المستخدم',
    paragraphs: [
      'يمكن للمستخدم طلب تعديل أو حذف بياناته الشخصية وفق الأنظمة المعمول بها.',
    ],
  },
  {
    id: 'children',
    title: 'خصوصية الأطفال',
    paragraphs: [
      'التطبيق مخصص للبالغين فقط ولا يسمح باستخدامه لمن هم دون 18 عامًا.',
    ],
  },
  {
    id: 'cookies',
    title: 'ملفات التتبع والتحليلات',
    paragraphs: [
      'قد يستخدم التطبيق أدوات تحليل وتقنيات تتبع لتحسين الأداء وتجربة الاستخدام.',
    ],
  },
  {
    id: 'updates',
    title: 'تحديثات السياسة',
    paragraphs: [
      'يُنصح العملاء بمراجعة سياسة الخصوصية بشكل دوري لمعرفة أي تحديثات.',
    ],
  },
  {
    id: 'contact',
    title: 'معلومات التواصل',
    paragraphs: [
      'البريد الإلكتروني: rag33eed@gmail.com',
      'رقم التواصل: +966 56 655 6638',
    ],
  },
];

export function getPrivacyPolicySections(locale: LegalLocale): LegalDocumentSection[] {
  return locale === 'ar' ? PRIVACY_AR : PRIVACY_EN;
}
