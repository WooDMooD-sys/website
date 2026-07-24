# Publishing the WoodMood site

**Important:** This site is hosted on **Cloudflare** (a Worker that serves these files).
Pushing changes to GitHub does **NOT** update the live site on its own.

To make changes appear on **connectwoodmood.com**, you must deploy to Cloudflare:

```
cd "C:\Users\Olivier\Documents\perso\WoodMood\Site Internet"
npx wrangler deploy
```

- If it asks you to log in, run `npx wrangler login` first (approve in the browser), then deploy again.
- After deploying, open the page and hard-refresh with **Ctrl + F5** to clear the browser cache.
- Requires Node.js installed (https://nodejs.org).

So the full flow for any change is: **edit → (commit/push to GitHub) → `npx wrangler deploy` → hard refresh.**
The GitHub push is just a backup of the code; the deploy is what actually publishes.
