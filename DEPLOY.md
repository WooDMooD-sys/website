# Publishing the WoodMood site

**Important:** This site is hosted on **Cloudflare** (a Worker that serves these files).
Pushing changes to GitHub does **NOT** update the live site on its own.

Since 9 December 2026 the live site is the NEW site, whose pages are edited in
`Downloads\woodmood-site\source`. To publish them on **connectwoodmood.com**:

```
cd "C:\Users\Olivier\Documents\perso\WoodMood\Site Internet"
node build-site.mjs
npx wrangler deploy
```

`build-site.mjs` writes the public version into `public/` (clean addresses, no drafts). Old-site addresses are
redirected in `src/index.js`. The old site is kept in git under the tag `ancien-site-2026-12-09`; to put the
previous online version back: `npx wrangler rollback`.

- If it asks you to log in, run `npx wrangler login` first (approve in the browser), then deploy again.
- After deploying, open the page and hard-refresh with **Ctrl + F5** to clear the browser cache.
- Requires Node.js installed (https://nodejs.org).

So the full flow for any change is: **edit → (commit/push to GitHub) → `npx wrangler deploy` → hard refresh.**
The GitHub push is just a backup of the code; the deploy is what actually publishes.
