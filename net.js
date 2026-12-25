/* اتصال Firebase المشترك بين هاتف التحكم وهاتفي الفريقين */
(function () {
  'use strict';
  const Net = { connected: false, offset: 0, error: '' };
  const statusCbs = [];
  const emit = () => statusCbs.forEach((f) => f());

  Net.onStatus = (f) => { statusCbs.push(f); f(); };
  Net.now = () => Date.now() + Net.offset;
  Net.fail = (msg) => { Net.error = msg; emit(); };
  Net.denied = () => Net.fail('القواعد ترفض الاتصال: انشر محتوى database.rules.json في Realtime Database ← Rules.');

  Net.init = () => {
    const c = window.FIREBASE_CONFIG;
    if (!c || !c.databaseURL || c.databaseURL.indexOf('PASTE') >= 0) {
      Net.fail('لم تُضف إعدادات Firebase بعد: عدّل الملف firebase-config.js (مع السطر databaseURL).');
      return false;
    }
    if (!window.firebase || !window.firebase.database) {
      Net.fail('تعذر تحميل Firebase. تأكد من الإنترنت ثم أعد فتح الصفحة.');
      return false;
    }
    try {
      firebase.initializeApp(c);
      Net.db = firebase.database();
    } catch (e) {
      Net.fail('إعدادات Firebase غير صحيحة: ' + e.message);
      return false;
    }
    let slow = setTimeout(() => Net.fail('لا يوجد اتصال بقاعدة البيانات. تحقق من الإنترنت ومن databaseURL.'), 9000);
    Net.db.ref('.info/serverTimeOffset').on('value', (s) => { Net.offset = s.val() || 0; });
    Net.db.ref('.info/connected').on('value', (s) => {
      Net.connected = s.val() === true;
      if (Net.connected) { clearTimeout(slow); Net.error = ''; }
      emit();
    });
    return true;
  };

  Net.room = (code, path) => Net.db.ref('rooms/' + code + (path ? '/' + path : ''));
  window.Net = Net;
})();
