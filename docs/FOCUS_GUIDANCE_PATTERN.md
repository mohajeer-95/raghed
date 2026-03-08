# Focus Guidance Pattern (Dimming Pattern)

## 📚 المصطلحات في عالم UI/UX

هذا النمط التصميمي يُعرف بعدة أسماء:

1. **Dimming Pattern / Spotlight Pattern** ⭐ (الأكثر شيوعاً)
   - تعتيم كل شيء ما عدا العنصر المستهدف
   - مثل ضوء المسرح الذي يسلط الضوء على ممثل واحد

2. **Progressive Disclosure**
   - الكشف التدريجي للمعلومات
   - إظهار ما هو مهم فقط في الوقت المناسب

3. **Visual Hierarchy with Focus**
   - التسلسل الهرمي البصري مع التركيز
   - توجيه عين المستخدم للعنصر المهم

4. **Attention Guidance / Visual Guidance**
   - توجيه الانتباه البصري
   - إرشاد المستخدم للخطوة التالية

5. **Modal Overlay with Focus**
   - طبقة مع التركيز على عنصر محدد
   - بدون إزعاج المستخدم بنوافذ منبثقة

---

## 🎯 متى نستخدم هذا الـ Pattern؟

### ✅ حالات الاستخدام المثالية:

1. **Required Fields / Missing Information**
   - ✅ حقل مطلوب غير مملوء
   - ✅ عنوان التوصيل مفقود
   - ✅ طريقة الدفع غير محددة

2. **Feature Discovery**
   - ✅ ميزة جديدة تحتاج شرح
   - ✅ دليل المستخدم (Onboarding)
   - ✅ نصائح الاستخدام (Tooltips)

3. **Error Recovery**
   - ✅ خطأ يحتاج إصلاح فوري
   - ✅ حالة فشل تتطلب إجراء
   - ✅ تحذير مهم

4. **Progressive Onboarding**
   - ✅ خطوات التسجيل
   - ✅ إعداد الحساب لأول مرة
   - ✅ جولة تعريفية

5. **Action Required States**
   - ✅ موافقة مطلوبة
   - ✅ تأكيد مهم
   - ✅ خطوة حاسمة في العملية

---

## 🚫 متى لا نستخدمه؟

- ❌ معلومات عادية (لا تحتاج تركيز)
- ❌ عناصر اختيارية
- ❌ حالات خطأ بسيطة (Toast كافٍ)
- ❌ عندما يكون المستخدم في منتصف مهمة مهمة

---

## 💡 أمثلة على الاستخدام في التطبيق

### 1. **Cart Screen** (مطبّق حالياً)
```tsx
// عندما لا يوجد عنوان توصيل
<FocusGuidance
  isActive={!hasAddress && !isEmpty}
  arrowConfig={{ position: 'bottom', color: '#FF9500' }}
  onOverlayPress={() => handleNudge()}
>
  <CartContent />
</FocusGuidance>
```

### 2. **Checkout Screen - Payment Method**
```tsx
// عندما لا توجد بطاقة دفع
<FocusGuidance
  isActive={!hasPaymentMethod && hasAddress}
  arrowConfig={{ position: 'bottom', color: '#FF9500' }}
>
  <CheckoutContent />
</FocusGuidance>
```

### 3. **Profile Setup - First Time**
```tsx
// عند إعداد الملف الشخصي لأول مرة
<FocusGuidance
  isActive={!hasProfilePicture}
  arrowConfig={{ position: 'top', color: '#1B5E20' }}
>
  <ProfileSetupContent />
</FocusGuidance>
```

### 4. **Order Review - Missing Info**
```tsx
// عند مراجعة الطلب قبل الإرسال
<FocusGuidance
  isActive={!hasConfirmedAddress}
  arrowConfig={{ position: 'right', color: '#FF9500' }}
>
  <OrderReviewContent />
</FocusGuidance>
```

### 5. **Onboarding Flow**
```tsx
// في جولة التعريفية
<FocusGuidance
  isActive={currentStep === 2}
  arrowConfig={{ position: 'bottom', color: '#1B5E20' }}
  dimOpacity={0.2}
>
  <OnboardingContent />
</FocusGuidance>
```

---

## 🎨 أفضل الممارسات (Best Practices)

### ✅ DO (افعل):
- ✅ استخدم ألوان هادئة (برتقالي، أخضر فاتح)
- ✅ اجعل الحركة بطيئة وهادئة
- ✅ استخدم opacity منخفضة (0.15-0.2)
- ✅ أضف سهم واضح يشير للعنصر
- ✅ امنح المستخدم وقتاً للفهم
- ✅ استخدم spring animations للحركة الطبيعية

### ❌ DON'T (لا تفعل):
- ❌ لا تستخدم ألوان حمراء قوية (تبدو كخطأ)
- ❌ لا تجعل الحركة سريعة أو متكررة
- ❌ لا تعتم الشاشة بالكامل (0.5+ opacity)
- ❌ لا تستخدم popups مع هذا الـ pattern
- ❌ لا تفرض على المستخدم (لا تجعله إلزامي)
- ❌ لا تستخدمه في كل مكان (فقدان التأثير)

---

## 📦 المكون القابل لإعادة الاستخدام

تم إنشاء مكون `FocusGuidance` في:
```
src/components/common/FocusGuidance.tsx
```

### الاستخدام الأساسي:
```tsx
import FocusGuidance from '../components/common/FocusGuidance';

<FocusGuidance
  isActive={showGuidance}
  arrowConfig={{
    position: 'bottom', // 'top' | 'bottom' | 'left' | 'right'
    color: '#FF9500',
    size: 24,
  }}
  dimOpacity={0.15}
  contentOpacity={0.65}
  onOverlayPress={() => handleNudge()}
>
  <YourContent />
</FocusGuidance>
```

---

## 🌟 أمثلة من تطبيقات شهيرة

### 1. **Uber / Careem**
- عند طلب الرحلة بدون تحديد موقع
- تعتيم الخريطة + سهم يشير لزر "حدد موقعك"

### 2. **Instagram**
- عند إضافة قصة لأول مرة
- تعتيم الشاشة + سهم يشير لزر الكاميرا

### 3. **Apple iOS**
- في إعدادات الخصوصية
- تعتيم الشاشة + إبراز الإعداد المطلوب

### 4. **Google Maps**
- عند البحث عن موقع
- تعتيم الخريطة + إبراز نتائج البحث

---

## 🎯 المبادئ الأساسية

1. **Guidance, Not Pressure** (إرشاد، لا ضغط)
   - توجيه لطيف وليس إجبار

2. **Less is More** (الأقل هو الأكثر)
   - لا تستخدمه كثيراً ليبقى فعّالاً

3. **Context Matters** (السياق مهم)
   - استخدمه فقط عندما يكون ضرورياً

4. **Smooth Transitions** (انتقالات سلسة)
   - حركات هادئة وطبيعية

5. **Clear Visual Hierarchy** (تسلسل بصري واضح)
   - العنصر المهم واضح جداً

---

## 📝 الخلاصة

هذا الـ **Dimming Pattern / Focus Guidance** هو:
- ✅ نمط قوي لتوجيه الانتباه
- ✅ مناسب للتطبيقات الحديثة
- ✅ يمنح تجربة مستخدم ممتازة
- ✅ قابل لإعادة الاستخدام
- ✅ يعمل مع RTL/LTR

**استخدمه بحكمة** - فقط عندما يكون ضرورياً حقاً! 🎯

