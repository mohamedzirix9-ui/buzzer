# جرس المسابقات

هاتف للتحكم وعرض النتائج + هاتف لكل فريق، متصلة عبر Firebase. ويوجد أيضاً وضع الهاتف الواحد.

## 1) Firebase (مرة واحدة)
1. افتح https://console.firebase.google.com وأنشئ مشروعاً.
2. Build ← Realtime Database ← Create Database (اختر أقرب منطقة، مثل europe-west1) ← Locked mode.
3. في تبويب Rules الصق محتوى الملف `database.rules.json` ثم Publish.
4. Project settings ⚙️ ← Your apps ← أيقونة `</>` ← سجّل التطبيق وانسخ `firebaseConfig`.
5. ضع القيم في `firebase-config.js`. تأكد من وجود `databaseURL` (إن لم يظهر، انسخه من صفحة Realtime Database).

## 2) GitHub Pages
1. في github.com أنشئ مستودعاً Public جديداً.
2. Add file ← Upload files ← ارفع كل الملفات ← Commit.
3. Settings ← Pages ← Source: Deploy from a branch ← main / (root) ← Save.
4. بعد دقيقة أو دقيقتين يظهر الرابط: `https://USERNAME.github.io/REPO/`

## 3) اللعب
1. هاتف التحكم: «إنشاء غرفة»، ثم أرسل رابط كل فريق من نافذة الغرفة.
2. انتظر ظهور 🟢1 و🟢2 ثم اضغط «ابدأ».
3. أبقِ الصفحات الثلاث مفتوحة والشاشات مضاءة.

## ملاحظات
- من يعرف رمز الغرفة (6 أرقام) يستطيع الانضمام إليها؛ لا تنشره.
- يفوز صاحب أقصر زمن استجابة. ينتظر هاتف التحكم 0.7 ثانية بعد وصول أول ضغطة، فإذا تأخرت ضغطة أكثر من ذلك (شبكة ضعيفة) لا تُحتسب.
- الخطة المجانية (Spark) لها حدود استعمال؛ راجعها في Firebase إذا استعمل الموقع عدد كبير من الناس.
