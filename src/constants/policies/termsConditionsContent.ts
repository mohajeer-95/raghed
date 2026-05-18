import type {LegalDocumentSection, LegalLocale} from './types';

const TERMS_EN: LegalDocumentSection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    paragraphs: [
      'Welcome to Ragheed mobile application operated by Raghed Sole Proprietorship Establishment. By accessing or using the application, you agree to comply with these Terms & Conditions.',
      'Saudi Arabia is the legal domicile of Raghed Sole Proprietorship Establishment.',
    ],
  },
  {
    id: 'acceptance',
    title: 'Acceptance of Terms',
    paragraphs: [
      'Using the application means you fully accept these Terms & Conditions and all related policies.',
    ],
  },
  {
    id: 'services',
    title: 'Services Provided',
    paragraphs: [
      'Ragheed provides online ordering and delivery services for vegetables, groceries, and related products within the Kingdom of Saudi Arabia.',
    ],
  },
  {
    id: 'eligibility',
    title: 'User Eligibility',
    paragraphs: [
      'Users under the age of 18 are not permitted to register or make transactions through the application.',
    ],
  },
  {
    id: 'account',
    title: 'Account Responsibility',
    paragraphs: [
      'Users are responsible for maintaining the confidentiality of their accounts and passwords.',
      'Cardholders must retain copies of transaction records and merchant policies.',
    ],
  },
  {
    id: 'pricing',
    title: 'Pricing & Payments',
    paragraphs: [
      'All prices are displayed in Saudi Riyal (SAR).',
      'Accepted payment methods include:',
      'Visa',
      'Mastercard',
      'Delivery fees will be calculated and displayed during checkout.',
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery Schedule',
    paragraphs: [
      'Customers may select from available delivery time slots provided within the application.',
      'Same-day delivery services may be available depending on location and operational conditions.',
    ],
  },
  {
    id: 'refunds',
    title: 'Cancellation, Refund & Exchange',
    paragraphs: [
      'Due to the nature of fresh vegetable and grocery products:',
      'Products are non-refundable',
      'Products are non-exchangeable',
      'Orders cannot be canceled after preparation or dispatch',
      'Refunds, if approved under exceptional cases, will be processed back to the original payment method within 7–14 business days depending on the issuing bank.',
    ],
  },
  {
    id: 'ip',
    title: 'Intellectual Property',
    paragraphs: [
      'All content, trademarks, logos, designs, images, and application materials are owned by Ragheed and may not be copied or reused without written permission.',
    ],
  },
  {
    id: 'media',
    title: 'Images & Videos',
    paragraphs: [
      'Images and videos used within the application are for illustrative purposes only.',
    ],
  },
  {
    id: 'third-party',
    title: 'Third-Party Services',
    paragraphs: [
      'The application may use third-party providers for payment processing, delivery services, notifications, analytics, or operational support.',
    ],
  },
  {
    id: 'ofac',
    title: 'OFAC & Sanctions Compliance',
    paragraphs: [
      'Ragheed will not trade with or provide services to countries or regions sanctioned by OFAC or other prohibited jurisdictions.',
    ],
  },
  {
    id: 'liability',
    title: 'Limitation of Liability',
    paragraphs: [
      'Ragheed shall not be liable for indirect damages, delays caused by external circumstances, technical interruptions, or force majeure events.',
    ],
  },
  {
    id: 'force-majeure',
    title: 'Force Majeure',
    paragraphs: [
      'Ragheed shall not be responsible for delays or failures caused by events beyond reasonable control including natural disasters, governmental restrictions, internet outages, or emergencies.',
    ],
  },
  {
    id: 'confidentiality',
    title: 'Confidentiality & Data Protection',
    paragraphs: [
      'Customer information is handled securely and in accordance with the Privacy Policy.',
    ],
  },
  {
    id: 'governing-law',
    title: 'Governing Law',
    paragraphs: [
      'These Terms & Conditions shall be governed by the laws and regulations of the Kingdom of Saudi Arabia.',
    ],
  },
  {
    id: 'amendments',
    title: 'Amendments',
    paragraphs: [
      'Ragheed reserves the right to update or modify these Terms & Conditions at any time.',
    ],
  },
  {
    id: 'contact',
    title: 'Contact Information',
    paragraphs: [
      'Ragheed',
      'Email: rag33eed@gmail.com',
      'Phone: +966 56 655 6638',
    ],
  },
];

const TERMS_AR: LegalDocumentSection[] = [
  {
    id: 'introduction',
    title: 'المقدمة',
    paragraphs: [
      'مرحبًا بكم في تطبيق رغيد التابع لمؤسسة Raghed الفردية.',
      'باستخدام التطبيق فإنك توافق على الالتزام بهذه الشروط والأحكام وجميع السياسات المرتبطة بها.',
      'المملكة العربية السعودية هي دولة الإقامة القانونية لمؤسسة Raghed الفردية.',
    ],
  },
  {
    id: 'services',
    title: 'الخدمات المقدمة',
    paragraphs: [
      'يوفر تطبيق رغيد خدمات طلب وتوصيل الخضروات والمنتجات الغذائية داخل المملكة العربية السعودية.',
    ],
  },
  {
    id: 'eligibility',
    title: 'أهلية الاستخدام',
    paragraphs: [
      'لا يُسمح للأشخاص الذين تقل أعمارهم عن 18 عامًا بالتسجيل أو إجراء أي معاملات عبر التطبيق.',
    ],
  },
  {
    id: 'account',
    title: 'مسؤولية الحساب',
    paragraphs: [
      'يتحمل المستخدم مسؤولية الحفاظ على سرية بيانات حسابه وكلمة المرور الخاصة به.',
      'ويجب على حاملي البطاقات الاحتفاظ بنسخة من سجلات المعاملات وسياسات التاجر.',
    ],
  },
  {
    id: 'pricing',
    title: 'الأسعار وطرق الدفع',
    paragraphs: [
      'جميع الأسعار معروضة بالريال السعودي (SAR).',
      'وسائل الدفع المقبولة:',
      'Visa',
      'Mastercard',
      'يتم احتساب رسوم التوصيل وعرضها عند إتمام عملية الدفع.',
    ],
  },
  {
    id: 'delivery',
    title: 'جدول التوصيل',
    paragraphs: [
      'يمكن للمستخدم اختيار وقت التوصيل المناسب من المواعيد المتاحة داخل التطبيق.',
      'قد تتوفر خدمة التوصيل في نفس اليوم حسب المنطقة وظروف التشغيل.',
    ],
  },
  {
    id: 'refunds',
    title: 'سياسة الإلغاء والاسترداد والاستبدال',
    paragraphs: [
      'نظرًا لطبيعة المنتجات الطازجة:',
      'المنتجات غير قابلة للاسترداد',
      'المنتجات غير قابلة للاستبدال',
      'لا يمكن إلغاء الطلب بعد تجهيزه أو شحنه',
      'وفي الحالات الاستثنائية التي تتم الموافقة فيها على الاسترداد، يتم إعادة المبلغ إلى وسيلة الدفع الأصلية خلال 7 إلى 14 يوم عمل حسب البنك المُصدر.',
    ],
  },
  {
    id: 'ip',
    title: 'الملكية الفكرية',
    paragraphs: [
      'جميع الشعارات والتصاميم والصور والمحتويات الخاصة بالتطبيق مملوكة لرغيد ولا يجوز استخدامها دون إذن خطي مسبق.',
    ],
  },
  {
    id: 'media',
    title: 'الصور ومقاطع الفيديو',
    paragraphs: [
      'جميع الصور ومقاطع الفيديو داخل التطبيق لأغراض توضيحية فقط.',
    ],
  },
  {
    id: 'third-party',
    title: 'خدمات الجهات الخارجية',
    paragraphs: [
      'قد يستخدم التطبيق مزودي خدمات خارجيين للدفع الإلكتروني أو التوصيل أو التحليلات أو الإشعارات.',
    ],
  },
  {
    id: 'ofac',
    title: 'قيود OFAC والعقوبات',
    paragraphs: [
      'لن يقوم رغيد بالتعامل أو تقديم خدمات لدول أو مناطق خاضعة لعقوبات OFAC أو أي مناطق محظورة.',
    ],
  },
  {
    id: 'liability',
    title: 'تحديد المسؤولية',
    paragraphs: [
      'لا يتحمل رغيد أي مسؤولية عن الأضرار غير المباشرة أو التأخيرات الناتجة عن ظروف خارجة عن الإرادة أو حالات القوة القاهرة.',
    ],
  },
  {
    id: 'force-majeure',
    title: 'القوة القاهرة',
    paragraphs: [
      'لا يتحمل رغيد المسؤولية عن أي تأخير أو توقف ناتج عن الكوارث الطبيعية أو انقطاع الإنترنت أو القرارات الحكومية أو الظروف الطارئة.',
    ],
  },
  {
    id: 'confidentiality',
    title: 'السرية وحماية البيانات',
    paragraphs: [
      'يتم التعامل مع بيانات المستخدمين بسرية ووفقًا لسياسة الخصوصية.',
    ],
  },
  {
    id: 'governing-law',
    title: 'القانون الناظم',
    paragraphs: [
      'تخضع هذه الشروط والأحكام لأنظمة وقوانين المملكة العربية السعودية.',
    ],
  },
  {
    id: 'amendments',
    title: 'التعديلات',
    paragraphs: [
      'يحق لرغيد تعديل هذه الشروط والأحكام في أي وقت.',
    ],
  },
  {
    id: 'contact',
    title: 'معلومات التواصل',
    paragraphs: [
      'رغيد',
      'البريد الإلكتروني: rag33eed@gmail.com',
      'رقم التواصل: +966 56 655 6638',
    ],
  },
];

export function getTermsConditionsSections(locale: LegalLocale): LegalDocumentSection[] {
  return locale === 'ar' ? TERMS_AR : TERMS_EN;
}
