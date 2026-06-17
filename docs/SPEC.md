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
├─ features/history/              # HistoryPage, PostList, PostCard, EditPostModal, usePostHistory
├─ components/ui/                 # Button, Toggle, Spinner, Toast, ConfirmDialog, AuroraBackground
├─ components/layout/             # AppHeader (לוגו + ניווט, משותף לדפים)
├─ hooks/                         # usePublisher, useMediaUpload, useAiPolish, useAuth, useToast
├─ lib/                           # supabaseClient, platformConfig, validation, buildPayload, submitToWebhook, posts
└─ config/env.js
supabase/functions/ai-polish/     # Edge Function — קורא ל-Claude עם מפתח כ-secret
supabase/migrations/              # 0001_create_posts.sql — טבלת posts + RLS
```

## ניהול State
- **גלובלי:** `AuthProvider` (session/user מ-Supabase Auth), `ToastProvider` (תור הודעות).
- **מקומי — `usePublisher` (useReducer):** תוכן, מדיה, דגלי פלטפורמות (multi-select), טאב תצוגה מקדימה, תזמון, סטטוס שליחה. ולידציה נגזרת (derived) בכל render דרך `validation.js` — לא state נפרד.
- **`useMediaUpload`:** מחזור חיים אסינכרוני נפרד להעלאת תמונה ל-Supabase Storage; בהצלחה מעדכן את ה-reducer הראשי.

## סכמת Payload ל-Make.com
```json
{
  "action": "create",
  "postId": "<uuid>",
  "content": "...",
  "media": {
    "url": "https://.../media/abc.jpg",
    "type": "image",
    "thumbnail": null,
    "items": [
      { "url": "https://.../media/abc.jpg", "type": "image", "thumbnail": null },
      { "url": "https://.../media/clip.mp4", "type": "video", "thumbnail": "https://.../media/poster.jpg" }
    ]
  },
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
- `action`: `"create"` (פרסום) · `"update"` (עריכה) · `"delete"` (מחיקה). אותו Webhook משרת את שלוש הפעולות.
- `postId`: מזהה ה-UUID של הפוסט, נוצר בצד הלקוח ומשותף בין הדאטה בייס ל-Make. משמש לקשר (correlation) כדי לעדכן/למחוק את הפוסט החי.
- `media`: תומך ב**קרוסלה מעורבת** של עד 5 פריטים (תמונות + סרטונים) דרך `media.items` (מערך מסודר של `{ url, type, thumbnail }`). `media.url`/`media.type`/`media.thumbnail` משקפים את הפריט הראשון לשם תאימות לאחור. לכל פריט **וידאו** נוצרת אוטומטית תמונת `thumbnail` (פוסטר) — **Buffer דורש thumbnail לפרסום וידאו** (אחרת `400: Picture parameter passed without thumbnail parameter`); יש למפות אותה לשדה ה-thumbnail במודול ה-Buffer ב-Make. ב-DB השדה נשמר בעמודת `media_items` (jsonb), ועמודת `media_url` הישנה מאוכלסת בכתובת הפריט הראשון. בתצוגה המקדימה: באינסטגרם הקרוסלה ניתנת להחלקה (חיצים/נקודות/מונה), ובכל הפלטפורמות פריט וידאו מוצג כנגן (`<video controls>`).

## לוגיקת Make.com (מומלצת)
```
Webhook → Router לפי action
  ├─ action = "create" → (אם isScheduled) Sleep עד scheduledAt → Router פלטפורמות:
  │     ├─ Filter platforms.linkedin=true   → LinkedIn: Create Post
  │     ├─ Filter platforms.twitter=true    → X: Create Tweet
  │     └─ Filter platforms.instagram=true + media.url EXISTS → Instagram: Publish Photo
  │     └─ שמירת מיפוי postId → מזהי הפוסט בכל פלטפורמה (Data Store)
  ├─ action = "update" → שליפת המיפוי לפי postId → עדכון הפוסט בכל פלטפורמה
  └─ action = "delete" → שליפת המיפוי לפי postId → מחיקת הפוסט בכל פלטפורמה + ניקוי המיפוי
```
> **מצב נוכחי בתרחיש** (id `5416236`): התרחיש **פעיל ותקין**. ניתוב לפי `action` מומש. **LinkedIn מחובר ופועל אמיתית** (connection 9463413). Twitter, Instagram, ו-update/delete הם כרגע HTTP placeholders. הצעדים הבאים: חיבור Instagram/X אמיתיים + Data Store למיפוי `postId`→מזהי הפוסט עבור עריכה/מחיקה אמיתית — ראה [`docs/make/README.md`](./make/README.md).

## היסטוריית פוסטים, עריכה ומחיקה
- כל פרסום מוצלח נשמר בטבלת `posts` ב-Supabase (`supabase/migrations/0001_create_posts.sql`, מוגן RLS פר-משתמש).
- `src/lib/posts.js` מתזמר את הזרימה: לכל פעולה (create/update/delete) **קודם** נשלחת קריאה ל-Make ורק לאחר מכן נכתב הדאטה בייס.
- דף `/history` (`src/features/history/`) מציג את הפוסטים, עם מודאל עריכה (משתמש מחדש ב-`usePublisher` + רכיבי ה-Composer) ודיאלוג אישור מחיקה.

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
