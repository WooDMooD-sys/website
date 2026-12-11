// Construit la version publique du NOUVEAU site WooDMooD (pages « .dc.html ») dans public/,
// avec des adresses propres (connectwoodmood.com/poele-a-bois-automatique/…). Ensuite : npx wrangler deploy
//
//   node build-site.mjs
//
// Source : <dossier personnel>\Downloads\woodmood-site\source (ou variable NOUVEAU_SITE).
// - Seules les pages de la liste PAGES sont publiées ; les brouillons (« Brouillon à relire ») et les fichiers « _… » jamais.
// - Les liens « X.dc.html » deviennent les adresses propres ; chaque page reçoit <base href="/"> pour que ses
//   images et éléments partagés (Header, Footer…) se chargent depuis la racine.
// - La construction s'arrête si un lien mène à une page non publiée ou si un signe de brouillon reste.
// L'ancien site est gardé dans git (étiquette « ancien-site-2026-12-09 ») ; retour arrière : npx wrangler rollback.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const SITE = "https://connectwoodmood.com";
const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = process.env.NOUVEAU_SITE || path.join(os.homedir(), "Downloads", "woodmood-site", "source");
const OUT = path.join(here, "public");

// page source → adresse publique (+ description pour les pages qui n'en ont pas)
const PAGES = {
  "Accueil.dc.html": "/",
  "Poele a bois automatique.dc.html": "/poele-a-bois-automatique/",
  "Aides poele a bois.dc.html": "/aides-poele-a-bois/",
  "FAQ.dc.html": "/faq/",
  "Projet maison individuelle.dc.html": ["/votre-projet/maison-individuelle/", "Trois maisons équipées d’un poêle à bûches automatique WooDMooD : photos, vidéos et avis des clients, de 110 à 150 m²."],
  "Projet grands espaces.dc.html": ["/votre-projet/grands-espaces/", "Loft, longère, château : le poêle à bûches automatique WooDMooD chauffe les grands volumes en continu, 8 à 11 h sans recharger."],
  "Projet loft et longere.dc.html": ["/votre-projet/loft-et-longere/", "Un poêle à bûches automatique WooDMooD dans un loft et une longère : exemple d’installation, photos et avis du client."],
  "Projet chateau.dc.html": ["/votre-projet/chateau/", "Un poêle à bûches automatique WooDMooD dans un château : exemple d’installation dans une grande pièce de réception."],
  "Projet entreprises.dc.html": ["/votre-projet/entreprises/", "Atelier, bureau : un poêle à bûches automatique WooDMooD pour chauffer un local professionnel au bois, sans corvée de rechargement."],
  "Projet atelier.dc.html": ["/votre-projet/atelier/", "Chauffer un atelier au bois avec le poêle à bûches automatique WooDMooD : 8 à 11 h d’autonomie, piloté depuis le téléphone."],
  "Projet bureau.dc.html": ["/votre-projet/bureau/", "Chauffer des bureaux au bois avec le poêle à bûches automatique WooDMooD : 8 à 11 h d’autonomie, piloté depuis le téléphone."],
  "Showrooms.dc.html": "/showrooms/",
  "Showroom Angers.dc.html": "/showrooms/angers/",
  "Notre histoire.dc.html": "/notre-histoire/",
  "Blog.dc.html": "/blog/",
  "Article insertion automatique.dc.html": "/blog/fonctionnement-poele-a-bois-insertion-automatique/",
  "Presse.dc.html": "/presse/",
  "Contact.dc.html": "/contact/",
  "Mentions legales.dc.html": "/mentions-legales/",
  "Plan du site.dc.html": "/plan-du-site/",
};
// anciennes adresses absolues (images, vidéos de l'ancien site) → fichiers du nouveau site
const OLD_URLS = {
  "/woodmood-logo.png": "/assets/woodmood-logo.png",
  "/img/poele-a-bois-automatique-grand-espace-woodmood.jpg": "/assets/hero-grand-espace.jpg",
  "/img/poele-a-bois-automatique-woodmood.jpg": "/assets/poele-devant.jpg",
  "/img/poele-a-buches-insertion-automatique-buches-woodmood.jpg": "/assets/insertion-buches.jpg",
  "/img/produits/poele-a-buches-goulotte-insertion-buche-woodmood.jpg": "/assets/goulotte.jpg",
  "/img/showrooms/entree-showroom-woodmood-angers-6-rue-montrieux.jpg": "/assets/showroom-angers.jpg",
  "/img/projets/exemples/maison-yvelines-veranda-poele-woodmood.jpg": "/assets/client-yvelines-veranda.jpg",
  "/video/temoignage-yvelines-poele-woodmood-1.mp4": "/assets/demo/video/temoignage-yvelines-poele-woodmood-1.mp4",
  "/video/insertion-automatique-buches-woodmood.mp4": "/assets/insertion-buches.mp4",
};

const url = (v) => (Array.isArray(v) ? v[0] : v);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function list(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? list(full, base) : [path.relative(base, full).split(path.sep).join("/")];
  });
}
const all = list(SRC).filter((r) => !r.split("/").some((p) => p.startsWith("_")));
const read = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
for (const p of Object.keys(PAGES)) if (!fs.existsSync(path.join(SRC, p))) { console.error("Page absente : " + p); process.exit(1); }

const DRAFT = /Brouillon à relire/;
const dcFiles = all.filter((r) => r.endsWith(".dc.html") && !r.includes("/"));
const drafts = dcFiles.filter((f) => DRAFT.test(read(f)));
for (const p of Object.keys(PAGES)) if (drafts.includes(p)) { console.error("Page publiée encore en brouillon : " + p); process.exit(1); }

// éléments partagés : tout ce qu'importent les pages publiées (et leurs propres imports)
const parts = new Set();
const queue = Object.keys(PAGES);
while (queue.length) for (const [, n] of read(queue.shift()).matchAll(/<dc-import name="([^"]+)"/g)) {
  const f = n + ".dc.html"; if (!parts.has(f)) { parts.add(f); queue.push(f); }
}

// noms de fichiers des pages, du plus long au plus court (« Projet maison individuelle » avant « Maison individuelle »)
const names = Object.keys(PAGES).sort((a, b) => b.length - a.length);
const SIGNS = [/brouillon/i, /à compléter/i, /à fournir/i, /à reprendre/i, /lorem ipsum/i, /\[(TODO|XXX)\b/];
const problems = [];

function transform(rel, html, selfUrl) {
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  for (const d of drafts) { // liens vers un brouillon : entrée du plan du site retirée, sinon vers le Blog
    html = html.replace(new RegExp(`[ \\t]*<li[^>]*><a href="${esc(d)}[^"]*"[^>]*>[\\s\\S]*?</a></li>\\r?\\n?`, "g"), "");
    html = html.split(d).join("Blog.dc.html").split(encodeURI(d)).join("Blog.dc.html");
  }
  for (const n of names) html = html.split(n).join(url(PAGES[n])).split(encodeURI(n)).join(url(PAGES[n]));
  for (const [o, n] of Object.entries(OLD_URLS)) html = html.split(SITE + o).join(SITE + n);
  if (selfUrl) html = html.replace(/href="#/g, `href="${selfUrl}#`); // ancres internes (à cause de <base>)
  if (selfUrl) html = html.replace(/href: '#' \+/g, `href: '${selfUrl}#' +`); // ancres construites en JS
  for (const re of SIGNS) { const m = html.match(re); if (m) problems.push(`${rel} : « ${html.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, " ").trim()} »`); }
  for (const [, l] of html.matchAll(/["'(]([^"'()\s]*\.dc\.html)/g)) if (!parts.has(decodeURIComponent(l.replace(/^\.\//, "")))) problems.push(`${rel} : lien vers une page non publiée : ${l}`);
  for (const [, l] of html.matchAll(new RegExp(esc(SITE) + "(/(?:img|video)/[^\"'\\s)]*)", "g"))) problems.push(`${rel} : ancienne adresse d'image/vidéo : ${l}`);
  return html;
}

const out = new Map(); // chemin dans public/ → contenu
for (const [p, v] of Object.entries(PAGES)) {
  const u = url(v);
  let html = transform(p, read(p), u);
  const head = [`<base href="/">`];
  if (!/rel="canonical"/.test(html)) head.push(`<link rel="canonical" href="${SITE}${u}">`);
  else if (!html.includes(`rel="canonical" href="${SITE}${u}"`)) problems.push(`${p} : adresse canonique différente de ${u}`);
  if (Array.isArray(v) && !/name="description"/.test(html)) {
    html = html.replace(/<\/title>/, () => `</title>\n<meta name="description" content="${v[1]}">`);
  }
  html = html.replace(/<html>/i, '<html lang="fr">').replace(/<head>/i, () => "<head>\n" + head.filter((h) => h.startsWith("<base") || h.startsWith("<link")).join("\n"));
  out.set(u.slice(1) + "index.html", html);
}
for (const f of parts) out.set(f, transform(f, read(f), null));
if (problems.length) { console.error("Rien n'a été construit :\n- " + problems.join("\n- ")); process.exit(1); }

// ── écriture ──
fs.rmSync(OUT, { recursive: true, force: true });
const write = (rel, data) => { const d = path.join(OUT, rel); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, data); };
for (const [rel, html] of out) write(rel, html);
const usedText = [...out.values()].join("\n");
let files = 0, skipped = 0;
for (const rel of all.filter((r) => !r.endsWith(".dc.html"))) {
  const name = rel.split("/").pop();
  const used = rel === "support.js" || usedText.includes(rel) || usedText.includes(encodeURI(rel)) || usedText.includes(name);
  if (used) { write(rel, fs.readFileSync(path.join(SRC, rel))); files++; } else skipped++;
}
for (const f of ["favicon.ico", "apple-touch-icon.png"]) if (fs.existsSync(path.join(here, f))) write(f, fs.readFileSync(path.join(here, f)));
const today = new Date().toISOString().slice(0, 10);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  Object.values(PAGES).map((v) => `  <url><loc>${SITE}${url(v)}</loc><lastmod>${today}</lastmod></url>`).join("\n") + `\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
write("404.html", `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page introuvable | WooDMooD</title><link rel="icon" type="image/png" href="/assets/favicon-192.png"><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#16120F;color:#F5F1EA;font-family:Montserrat,Arial,sans-serif;text-align:center;padding:24px}img{height:56px;margin-bottom:28px}h1{font-family:'Libre Caslon Text',Georgia,serif;font-weight:400;font-size:28px;margin:0 0 12px}p{color:#CFC5B8;margin:0 0 28px}a{display:inline-block;background:#FFA035;color:#16120F;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:999px}</style></head><body><div><img src="/assets/logo/logo-woodmood-blanc.svg" alt="WooDMooD"><h1>Cette page n’existe pas (ou plus).</h1><p>Le site WooDMooD a fait peau neuve : retrouvez tout depuis l’accueil.</p><a href="/">Aller à l’accueil</a></div></body></html>\n`);
console.log(`OK : ${Object.keys(PAGES).length} pages, ${parts.size} éléments partagés, ${files} fichiers copiés, ${skipped} inutilisés laissés de côté (public/)`);
if (drafts.length) console.log("Brouillons laissés de côté : " + drafts.join(", "));
