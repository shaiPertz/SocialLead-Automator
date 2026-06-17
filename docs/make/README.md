# Make.com Scenario — OmniChannel Social Publisher

**Scenario:** `OmniChannel Social Publisher` (id `5416236`), team `1866375`, zone `us2.make.com`
**Webhook:** `https://hook.us2.make.com/5d37elu51yidbow3cfuvfpj98b9dbwje` (= `VITE_MAKE_WEBHOOK_URL`)
**Backup of the pre-`action` blueprint:** [`scenario-5416236-backup.json`](./scenario-5416236-backup.json)

## Current structure (action routing — LIVE & ACTIVE)

```
Webhook (Receive from OmniPublisher)
└─ Router (branches on payload.action)
   ├─ action=create & platforms.linkedin=true            → LinkedIn: Create Post (REAL) (module 3)
   ├─ action=create & platforms.twitter=true             → HTTP placeholder → httpbin  (module 4)
   ├─ action=create & platforms.instagram=true & media   → HTTP placeholder → httpbin  (module 5)
   ├─ action=update                                      → HTTP placeholder → httpbin  (module 6)
   └─ action=delete                                      → HTTP placeholder → httpbin  (module 7)
```

The app (`src/lib/posts.js` → `buildPayload`) sends `action` (`create`/`update`/`delete`) and a
client-generated `postId` on every call. The router dispatches on that `action`.

The scenario is **valid and ACTIVE**. Publishing from the app with **LinkedIn** selected now posts
to the real LinkedIn account automatically.

### Fixes applied
- **LinkedIn connection attached** — module 3 now uses connection `9463413` ("My LinkedIn
  connection", account *Shai Pertz*). Previously `__IMTCONN__` was empty → `401: Empty oauth2
  access token`.
- **LinkedIn `type` field fixed** — was `"text"` (invalid for `linkedin:CreatePost` v2); the valid
  options are `""` (plain text post) or `"ARTICLE"`. Set to `""`.
- **Instagram neutralized to a placeholder** — there was no Instagram/Facebook connection, which
  kept the whole scenario invalid (un-activatable). Module 5 is now an HTTP placeholder so the
  scenario can be active. (Original `instagram-business:CreatePostPhoto` config is in the backup.)

## What's left (real platform support)

1. **Instagram (real):** create an Instagram Business (Facebook) connection, then replace the
   module 5 placeholder with `instagram-business:CreatePostPhoto` (see backup for its mapper:
   `caption` / `image_url`).
2. **X/Twitter (real):** replace the module 4 placeholder — Make removed native X support, so use
   an HTTP module against the X API v2, or a third-party X app.
3. **Real update/delete on the platforms** (replace module 6 & 7 placeholders):
   - Add a **Data Store** mapping `postId → { linkedinUrn, instagramMediaId, tweetId }`.
   - In each create branch, **write** the returned platform post id (LinkedIn `CreatePost` returns
     `id`) into the Data Store keyed by `{{1.postId}}`.
   - In the update/delete branches, **read** the Data Store by `{{1.postId}}` and call the
     platform's edit/delete endpoint with the resolved id.
   - Platform limits: Instagram doesn't allow editing a published photo (delete + recreate);
     LinkedIn/X deletion needs the original post URN / tweet id.
4. **LinkedIn scopes:** the connection has 2 scopes. If a real post fails with a permission error,
   reconnect LinkedIn with the `w_member_social` scope.

## Restoring the previous blueprint

If you ever need to revert, push `scenario-5416236-backup.json`'s `blueprint` back via the Make
API (`scenarios.update`) or paste it in the scenario's blueprint editor.
