// Worker de connectwoodmood.com : redirections, puis fichiers du site (dossier public/, construit par build-site.mjs).
// Anciennes adresses (ancien site, avant décembre 2026) → nouvelles adresses, en 301 pour garder le référencement.
const OLD = {
  "/index.html": "/",
  "/accueil-v1": "/",
  "/index-option-sidepanel": "/",
  "/produits": "/poele-a-bois-automatique/",
  "/poele-a-bois-automatique": "/poele-a-bois-automatique/",
  "/histoire": "/notre-histoire/",
  "/showrooms": "/showrooms/",
  "/contact": "/contact/",
  "/mentions-legales": "/mentions-legales/",
  "/politique-de-confidentialite": "/mentions-legales/",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1"; // essai en local (wrangler dev)
    if (!local && (url.protocol === "http:" || url.hostname === "www.connectwoodmood.com")) {
      url.protocol = "https:";
      url.hostname = "connectwoodmood.com";
      return Response.redirect(url.toString(), 301);
    }

    let p = url.pathname;
    if (p.length > 1 && p.endsWith("/") && OLD[p.slice(0, -1)] && OLD[p.slice(0, -1)] !== p) p = p.slice(0, -1);
    if (p.endsWith(".html") && OLD[p.slice(0, -5)]) p = p.slice(0, -5);
    if (OLD[p] && OLD[p] !== url.pathname) {
      url.pathname = OLD[p];
      return Response.redirect(url.toString(), 301);
    }

    // éléments partagés (Header.dc.html…) : servis directement, sans la redirection « .html » de Cloudflare
    if (url.pathname.endsWith(".dc.html")) {
      url.pathname = url.pathname.slice(0, -5);
      return env.ASSETS.fetch(new Request(url, request));
    }

    return env.ASSETS.fetch(request);
  },
};
