# Frontend — منصة م. عايض آل حمران

## تشغيل المشروع
```bash
npm install
npm start
```

## الملفات الرئيسية
- `src/App.js`             — نقطة الدخول والـ Routes
- `src/context/AuthContext.js` — إدارة الجلسة
- `src/services/api.js`    — طبقة الاتصال بالـ API
- `src/pages/`             — صفحات الموقع
- `src/components/`        — مكونات مشتركة

## المتغيرات البيئية
أنشئ ملف `.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```
