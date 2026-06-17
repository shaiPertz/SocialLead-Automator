# OmniChannel Social Publisher — פירוק לסטוריז

## Epic 0 — תשתית

### S0.1 Scaffolding
**As a** מפתח, **I want** פרויקט Vite+React+Tailwind+Supabase מוכן, **so that** אפשר לבנות פיצ'רים על תשתית נקייה.
**AC:** `npm run dev` עולה; הרקע, הגופנים (IBM Plex Sans Hebrew/Mono) וה-RTL נכונים.

### S0.2 קונפיג וסביבה
**As a** מפתח, **I want** שכבת קונפיג אחת ל-env vars, **so that** אין חשיפת סודות בטעות.
**AC:** `config/env.js` קורא `VITE_*` בלבד; `.gitignore` חוסם `.env`; מפתח Claude אינו ב-`VITE_*`.

### S0.3 רכיבי UI גנריים
**As a** מפתח, **I want** Button/Toggle/Spinner/Toast גנריים, **so that** רכיבי הפיצ'ר ייבנו עליהם בלי שכפול קוד.
**AC:** הרכיבים מיובאים ומוצגים נכון ב-Dashboard.

## Epic 1 — אימות

### S1.1 AuthProvider
**As a** משתמש, **I want** סשן Supabase Auth גלובלי, **so that** האפליקציה יודעת אם אני מחובר.
**AC:** `getSession` בעת עליה + `onAuthStateChange` מתעדכן; `userId` נגיש דרך `useAuth`.

### S1.2 LoginPage + Protected Route
**As a** משתמש לא מחובר, **I want** מסך התחברות/הרשמה, **so that** אוכל לגשת ל-Dashboard רק אחרי אימות.
**AC:** ללא session → הפניה ל-`/login`; אחרי התחברות → `/` (Dashboard).

## Epic 2 — קומפוזר וולידציה

### S2.1 platformConfig + usePublisher
**As a** מפתח, **I want** מקור אמת לפלטפורמות + reducer מרכזי, **so that** הוספת רשת עתידית = שינוי במקום אחד.
**AC:** `platformConfig.js` מכיל `limit/label/requiresMedia` לכל רשת; `usePublisher` חושף state+dispatch+ולידציה נגזרת.

### S2.2 PlatformSelector (multi-select)
**As a** משתמש, **I want** לבחור כמה רשתות יעד במקביל, **so that** אוכל לפרסם לכולן בבת אחת.
**AC:** לחיצה מבצעת toggle לדגל הרשת וגם קובעת אותה כטאב התצוגה המקדימה הפעיל.

### S2.3 Composer + CharCounter
**As a** משתמש, **I want** מונה תווים שמשתנה לפי הרשת הפעילה בתצוגה, **so that** אדע אם חרגתי מהמגבלה (280/2200/3000).
**AC:** המונה מציג צבע אזהרה כשחורגים מהמגבלה של הפלטפורמה המוצגת.

### S2.4 ולידציה (validation.js)
**As a** משתמש, **I want** שהמערכת תמנע ממני לשלוח פוסט לא תקין, **so that** לא אגרום לשגיאה ב-Make.
**AC:** submit מושבת אם: תוכן ריק, 0 פלטפורמות נבחרו, חריגה ממגבלת תווים, או Instagram נבחר בלי תמונה.

## Epic 3 — מדיה ותצוגה מקדימה

### S3.1 useMediaUpload + MediaUploader
**As a** משתמש, **I want** להעלות תמונה לפוסט, **so that** היא תופיע בפרסום ובתצוגה המקדימה.
**AC:** העלאה ל-Supabase Storage (bucket ציבורי) מחזירה public URL שנפתח בדפדפן; thumbnail מוצג בקומפוזר.

### S3.2 PhonePreview
**As a** משתמש, **I want** תצוגה מקדימה חיה בפלאפון, **so that** אראה איך הפוסט יראה בכל רשת.
**AC:** התצוגה מתעדכנת בזמן אמת לפי טקסט/תמונה/הרשת הפעילה; port נאמן ל-`PhonePreview.dc.html`.

### S3.3 ScheduleField + StatsCard
**As a** משתמש, **I want** לתזמן פרסום עתידי ולראות נתוני חשיפה, **so that** אקבל שליטה ותחושת מוצר אמיתי.
**AC:** `scheduledAt` נכנס ל-state כ-ISO8601; StatsCard מוצג כ-mock סטטי (אין קריאת backend).

## Epic 4 — AI, שליחה וחיבור Make

### S4.1 Edge Function ai-polish
**As a** משתמש, **I want** שכפתור "AI Magic Polish" ישכתב את הטקסט שלי, **so that** הפוסט יהיה מקצועי יותר.
**AC:** `supabase/functions/ai-polish` קורא ל-Claude (`claude-opus-4-8`) עם `ANTHROPIC_API_KEY` כ-secret; המפתח לא נחשף לקליינט בשום שלב.

### S4.2 useAiPolish + AiPolishButton
**As a** משתמש, **I want** לראות spinner בזמן השכתוב, **so that** אדע שהמערכת עובדת.
**AC:** לחיצה קוראת ל-Edge Function; בהצלחה מעדכן את תוכן הפוסט; שגיאה מציגה טוסט.

### S4.3 buildPayload + submitToWebhook
**As a** מפתח, **I want** בניית JSON תואם-סכמה ושליחה עם timeout/טיפול שגיאות, **so that** Make.com יקבל דאטה עקבי.
**AC:** ה-payload תואם לסכמה ב-`SPEC.md`; timeout/שגיאת רשת נתפסות ומוצגות למשתמש.

### S4.4 SubmitButton + Toasts + תרחיש Make
**As a** משתמש, **I want** משוב מיידי על תוצאת השליחה, **so that** אדע אם הפרסום הצליח.
**AC:** טוסט success/error לפי תוצאת הקריאה; ב-Make, ה-Router שולח רק לפלטפורמות עם flag `true`; Instagram דורש `media.url`.
