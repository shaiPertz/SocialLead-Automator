# OmniChannel Social Publisher — תיעוד פרויקט

## תקציר
אפליקציית ראווה (showcase) ב-React (Vite) המדמה מערכת פרסום תוכן רב-ערוצית: משתמש מחובר כותב פוסט אחד, מעלה תמונה אופציונלית, בוחר רשתות יעד (LinkedIn / X / Instagram), רואה תצוגה מקדימה חיה בפלאפון, ושולח את הנתונים ל-Webhook של Make.com שמבצע את הפרסום בפועל.

## עיצוב
מקור האמת לעיצוב: `ui-design/design_handoff_omnipublisher/` ("Aurora") — RTL עברית, גופני IBM Plex Sans Hebrew / IBM Plex Mono, glassmorphism כהה, רקע gradient aurora (`#09090f`, accent `#6366f1→#a855f7`).

## ארכיטקטורת רכיבים
```
src/
├─ main.jsx, App.jsx              # כניסה + Routing/Protected Route
├─ providers/                     # AuthProvider, ToastProvider
├─ pages/                         # LoginPage, DashboardPage
├─ features/publisher/            # Composer, PlatformSelector, MediaUploader,
│                                    PhonePreview, ScheduleField, StatsCard,
│                                    AiPolishButton, SubmitButton, PublisherCard
├─ components/ui/                 # Button, Toggle, Spinner, Toast, AuroraBackground
├─ hooks/                         # usePublisher, useMediaUpload, useAiPolish, useAuth, useToast
├─ lib/                           # supabaseClient, platformConfig, validation, buildPayload, submitToWebhook
└─ config/env.js
supabase/functions/ai-polish/     # Edge Function — קורא ל-Claude עם מפתח כ-secret
```

## ניהול State
- **גלובלי:** `AuthProvider` (session/user מ-Supabase Auth), `ToastProvider` (תור הודעות).
- **מקומי — `usePublisher` (useReducer):** תוכן, מדיה, דגלי פלטפורמות (multi-select), טאב תצוגה מקדימה, תזמון, סטטוס שליחה. ולידציה נגזרת (derived) בכל render דרך `validation.js` — לא state נפרד.
- **`useMediaUpload`:** מחזור חיים אסינכרוני נפרד להעלאת תמונה ל-Supabase Storage; בהצלחה מעדכן את ה-reducer הראשי.

## סכמת Payload ל-Make.com
```json
{
  "content": "...",
  "media": { "url": "https://.../media/abc.jpg", "type": "image" },
  "platforms": { "linkedin": true, "twitter": true, "instagram": false },
  "schedule": { "scheduledAt": null, "isScheduled": false },
  "metadata": {
    "userId": "<supabase session user id>",
    "timestamp": "ISO8601",
    "source": "omnichannel-publisher-web",
    "appVersion": "1.0.0"
  }
}
```

## לוגיקת Make.com (מומלצת)
```
Webhook → (אם isScheduled) Filter + Sleep עד scheduledAt → Router
  ├─ Filter platforms.linkedin=true   → LinkedIn: Create Post
  ├─ Filter platforms.twitter=true    → X: Create Tweet
  └─ Filter platforms.instagram=true + media.url EXISTS → Instagram: Publish Photo
```

## AI Magic Polish
פיצ'ר פונקציונלי: קריאה ל-Claude (`claude-opus-4-8`) דרך Supabase Edge Function (`supabase/functions/ai-polish`), כדי שמפתח ה-API לא יחשף בדפדפן. המפתח נשמר כ-secret:
```
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
```
הפרונט קורא ל-`supabase.functions.invoke("ai-polish", { body: { text, platform } })` ומקבל טקסט משוכתב.

> ⚠️ אם בעבר שותף מפתח Claude בצ'אט בטקסט גלוי — חובה לסובב אותו (rotate) ב-console.anthropic.com לפני production.

## משתני סביבה
| משתנה | מיקום | הערה |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env` (frontend) | ציבורי |
| `VITE_SUPABASE_ANON_KEY` | `.env` (frontend) | publishable key — ציבורי |
| `VITE_MAKE_WEBHOOK_URL` | `.env` (frontend) | כתובת ה-Webhook מ-Make |
| `ANTHROPIC_API_KEY` | Supabase Edge Function secret | **סוד** — אסור ב-`.env`/`VITE_*` |

## אימות מקצה-לקצה
ראה `docs/STORIES.md` ל-Acceptance Criteria מפורט פר-סטורי.
