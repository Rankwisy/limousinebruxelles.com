/**
 * Générateur du site statique limousinebruxelles.com (en-US à la racine, fr-BE sous /fr/, es-ES sous /es/).
 * Usage : node tools/build.mjs
 */
import { writeFileSync, mkdirSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from './site.mjs';
import { LOCALES, absUrl, keyOf, alternates } from './locales.mjs';
import { pagesFor } from './pages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const write = (rel, content) => {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, 'utf8');
  return rel;
};

/* ---- Empreinte des assets ----
   Le CSS et le JS sont servis avec un cache immuable d'un an ; sans empreinte
   dans l'URL, un visiteur déjà venu garderait l'ancienne feuille de style
   pendant un an. Le hachage du contenu change l'URL à chaque modification. */
const fingerprint = (rel) =>
  createHash('sha1').update(readFileSync(join(ROOT, rel))).digest('hex').slice(0, 10);
SITE.v = { css: fingerprint('css/style.css'), js: fingerprint('js/main.js') };

/* ---- Pages ---- */
const all = [];
const written = new Set();
for (const L of LOCALES) {
  for (const p of pagesFor(L)) {
    const rel = `${L.base}${p.slug}`;
    write(rel, p.html);
    written.add(rel.replace(/\\/g, '/'));
    all.push(p);
  }
}

/* ---- Nettoyage ----
   Les pages générées changent d'emplacement quand une langue change de dossier.
   Sans balayage, les anciens fichiers restent et sont servis en double.
   On supprime donc tout .html de l'arborescence de sortie qui n'a pas été
   écrit par ce build. */
const OUT_DIRS = ['', ...LOCALES.map((L) => L.base.replace(/\/$/, '')).filter(Boolean)];
const stale = [];
for (const d of new Set([...OUT_DIRS, 'en', 'fr', 'es'])) {
  const dir = join(ROOT, d);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.html')) continue;
    const rel = d ? `${d}/${f}` : f;
    if (!written.has(rel)) { rmSync(join(ROOT, rel)); stale.push(rel); }
  }
  // dossier de langue devenu vide (ex. /en/ après passage de l'anglais à la racine)
  if (d && existsSync(dir) && readdirSync(dir).length === 0) { rmSync(dir, { recursive: true }); stale.push(`${d}/`); }
}

/* ---- sitemap.xml (avec alternates hreflang) ---- */
const today = new Date().toISOString().slice(0, 10);
const urls = all.filter((p) => !p.noindex).map((p) => {
  const key = keyOf(p.locale, p.slug);
  const { alts: versions, xdefault } = key ? alternates(key) : { alts: [] };
  const alts = versions.length
    ? [...versions, ['x-default', xdefault]].map(([l, u]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${u}"/>`).join('\n')
    : '';
  return `  <url>
    <loc>${absUrl(p.locale, p.slug)}</loc>
${alts}
    <lastmod>${today}</lastmod>
    <changefreq>${p.freq || 'monthly'}</changefreq>
    <priority>${p.priority || '0.8'}</priority>
  </url>`;
}).join('\n');

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`);

/* ---- robots.txt ---- */
const disallow = LOCALES.map((L) => `Disallow: /${L.base}${L.slugs.thanks}`).join('\n');
write('robots.txt', `User-agent: *
Allow: /
${disallow}

# Assistants IA et moteurs de réponse — explicitement autorisés.
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: CCBot
Allow: /

Sitemap: ${SITE.domain}/sitemap.xml
`);

/* ---- llms.txt : résumé factuel pour les moteurs de réponse ---- */
const en = LOCALES.find((L) => L.code === 'en');
const fr = LOCALES.find((L) => L.code === 'fr');
const es = LOCALES.find((L) => L.code === 'es');
const esLinks = [...es.landings, ...es.vehicles]
  .map((d) => `- [${d.serviceName}](${SITE.domain}/${es.base}${d.slug}): ${d.sub}`).join('\n');
const enLinks = [...en.landings, ...en.vehicles]
  .map((d) => `- [${d.serviceName}](${SITE.domain}/${en.base}${d.slug}): ${d.sub}`).join('\n');

write('llms.txt', `# ${SITE.name}

> Chauffeured ground transportation in Brussels, Belgium: limousines, private
> chauffeurs, Mercedes V-Class minivans, minibuses and motorcoaches (buses) with
> a professional driver. Serving Brussels and the whole of Belgium, with airport
> transfers, weddings, VIP travel, conferences and group transportation.
> Quotes and bookings in English, French or Spanish, by phone or email.

## Key facts

- Business: ${SITE.name} (also known as Limousine Bruxelles)
- Based in: Brussels, Belgium. Serves all of Belgium and neighbouring countries on request.
- Phone: ${SITE.phone} (dial ${SITE.phoneHref}) — fastest way to reach us
- Email: ${SITE.email}
- Languages: English, French, Spanish, Dutch
- Capacity: 1 to approximately 50 passengers
- Vehicles: Mercedes S-Class (up to 3), Mercedes V-Class (up to 7), minibus (up to 8 seats), motorcoach (approx. 50 seats)
- Indicative rates, in EUR: minibus approx. €350/day; motorcoach approx. €600/day; limousines and cars with chauffeur quoted per trip
- Airports served: Brussels Zaventem (BRU), Brussels South Charleroi (CRL), Liège, Antwerp, Ostend, Lille, Amsterdam Schiphol
- All bookings include a professional chauffeur. No self-drive rental is offered.
- Response time for quote requests: within one business day

## English pages

- [Home — bus, minibus and limousine rental with chauffeur in Brussels](${SITE.domain}/${en.base})
- [Services](${SITE.domain}/${en.base}${en.slugs.services})
- [Fleet](${SITE.domain}/${en.base}${en.slugs.fleet})
- [Chauffeurs](${SITE.domain}/${en.base}${en.slugs.drivers})
- [Rates](${SITE.domain}/${en.base}${en.slugs.rates})
- [Contact and quote](${SITE.domain}/${en.base}${en.slugs.contact})
${enLinks}

## French pages

- [Accueil](${SITE.domain}/)
- [Nos services](${SITE.domain}/${fr.slugs.services})
- [Notre flotte](${SITE.domain}/${fr.slugs.fleet})
- [Tarifs](${SITE.domain}/${fr.slugs.rates})
- [Contact](${SITE.domain}/${fr.slugs.contact})

## Spanish pages (español, España)

- [Inicio: alquiler de autocar, minibús y limusina con chófer en Bruselas](${SITE.domain}/${es.base})
- [Servicios](${SITE.domain}/${es.base}${es.slugs.services})
- [Flota](${SITE.domain}/${es.base}${es.slugs.fleet})
- [Chóferes](${SITE.domain}/${es.base}${es.slugs.drivers})
- [Tarifas](${SITE.domain}/${es.base}${es.slugs.rates})
- [Contacto y presupuesto](${SITE.domain}/${es.base}${es.slugs.contact})
${esLinks}
`);

/* ---- Manifeste ---- */
write('site.webmanifest', JSON.stringify({
  name: SITE.name,
  short_name: 'Limousine Bruxelles',
  description: 'Chauffeured limousines, minibuses and buses in Brussels and Belgium.',
  start_url: '/',
  display: 'standalone',
  background_color: '#0A0A0C',
  theme_color: '#0A0A0C',
  lang: 'fr-BE',
  icons: [{ src: '/img/logo-limousine-bruxelles.png', sizes: '2009x584', type: 'image/png' }],
}, null, 2) + '\n');

/* ---- Favicon ---- */
write('img/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="10" fill="#0A0A0C"/>
  <text x="32" y="45" font-family="Georgia, 'Times New Roman', serif" font-size="40" fill="#C9A961" text-anchor="middle">A</text>
</svg>
`);

/* ---- En-têtes de sécurité (Netlify / Cloudflare Pages) ---- */
write('_headers', `/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; img-src 'self' https://images.unsplash.com data:; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; connect-src 'self'; form-action https://formsubmit.co; frame-ancestors 'self'; base-uri 'self'; object-src 'none'

/css/*
  Cache-Control: public, max-age=31536000, immutable

/js/*
  Cache-Control: public, max-age=31536000, immutable

/img/*
  Cache-Control: public, max-age=31536000, immutable
`);

/* ---- Redirections ---- */
const frS = fr.slugs, enS = en.slugs, esS = es.slugs;
const pad = (s, n = 36) => s.padEnd(n);

// Déménagement du français : la racine est passée à l'anglais, le français
// vit sous /fr/. Une 301 par page, générée depuis la liste réelle des pages
// pour qu'aucune URL indexée ne se perde.
const frMoved = all
  .filter((p) => p.locale.code === 'fr' && p.slug !== 'index.html')
  .map((p) => `${pad('/' + p.slug, 42)} /fr/${p.slug}  301!`)
  .join('\n');

write('_redirects', `# limousinebruxelles.be = vitrine française, l'adresse reste en .be
# L'ordre compte : Netlify applique la première règle qui correspond.
# 1. www -> apex, pour n'avoir qu'une seule forme du domaine
http://www.limousinebruxelles.be/*   https://limousinebruxelles.be/:splat     301!
https://www.limousinebruxelles.be/*  https://limousinebruxelles.be/:splat     301!
# 2. anglais et espagnol vivent sur le .com, pas sur le .be
https://limousinebruxelles.be/en/*   https://limousinebruxelles.com/:splat    301!
https://limousinebruxelles.be/es/*   https://limousinebruxelles.com/es/:splat 301!
# 3. le .be est déjà français : /fr/ y serait redondant
https://limousinebruxelles.be/fr/*   https://limousinebruxelles.be/:splat     301!
# 4. http -> https sur le .be
http://limousinebruxelles.be/*       https://limousinebruxelles.be/:splat     301!
# 5. Le point d exclamation final est indispensable : sans lui Netlify sert le fichier existant
#    plutôt que la réécriture, et .be/contact.html renvoyait la page anglaise.
#    La racine du .be. Le joker /* ne couvre pas le splat vide : sans ces deux
#    lignes, l'accueil .be retombait sur index.html, devenu anglais.
https://limousinebruxelles.be/           /fr/index.html                       200!
https://limousinebruxelles.be/index.html /fr/index.html                       200!
# 6. ressources communes, servies depuis la racine et non depuis /fr/.
#    Les pages françaises les appellent en ../css/... : juste depuis /fr/ sur
#    le .com, mais sur le .be la page est à la racine, donc ../ y reste et la
#    règle 7 cherchait /fr/css/... qui n'existe pas. La page s'affichait alors
#    sans aucun style ni image.
https://limousinebruxelles.be/css/*            /css/:splat                    200!
https://limousinebruxelles.be/js/*             /js/:splat                     200!
https://limousinebruxelles.be/img/*            /img/:splat                    200!
https://limousinebruxelles.be/site.webmanifest /site.webmanifest              200!
https://limousinebruxelles.be/robots.txt       /robots.txt                    200!
https://limousinebruxelles.be/sitemap.xml      /sitemap.xml                   200!
https://limousinebruxelles.be/llms.txt         /llms.txt                      200!
# 7. tout le reste : réécriture (200) vers /fr/, le visiteur reste sur .be
#    Les balises canonical désignent .com : c'est .com qui est indexé,
#    le .be est une vitrine, sans contenu dupliqué aux yeux de Google.
https://limousinebruxelles.be/*      /fr/:splat                               200!

# Déménagement : le français quitte la racine pour /fr/
${frMoved}

# Déménagement : l'anglais quitte /en/ pour la racine
# (après les raccourcis /en/... ci-dessous, sinon le joker les avalerait)
/en/bus-rental                     /${enS.vehCoach}                         301!
/en/airport-transfer               /${enS.svcAirport}                       301!
/en/*                              /:splat                                  301!

# Anciennes URL WordPress -> pages françaises correspondantes
/home                              /fr/                                     301!
/index.php                         /fr/                                     301!
/services                          /fr/${frS.services}                      301!
/nos-services                      /fr/${frS.services}                      301!
/flotte                            /fr/${frS.fleet}                         301!
/notre-flotte                      /fr/${frS.fleet}                         301!
/vehicules                         /fr/${frS.fleet}                         301!
/chauffeurs                        /fr/${frS.drivers}                       301!
/nos-chauffeurs                    /fr/${frS.drivers}                       301!
/tarifs                            /fr/${frS.rates}                         301!
/prix                              /fr/${frS.rates}                         301!
/devis                             /fr/${frS.contact}                       301!
/limousine                         /fr/${frS.svcLimo}                       301!
/chauffeur-prive                   /fr/${frS.svcChauffeur}                  301!
/minibus                           /fr/${frS.vehMinibus}                    301!
/autocar                           /fr/${frS.vehCoach}                      301!
/bus                               /fr/${frS.vehCoach}                      301!
/mariage                           /fr/${frS.svcWedding}                    301!
/aeroport                          /fr/${frS.svcAirport}                    301!
/navette-aeroport                  /fr/${frS.svcAirport}                    301!
/vip                               /fr/${frS.svcVip}                        301!
/evenements                        /fr/${frS.svcEvent}                      301!

# Raccourcis par langue
/english                           /                                        301!
/francais                          /fr/                                     301!
/espanol                           /es/                                     301!
/es/alquiler-autobus-belgica       /es/${esS.vehCoach}                      301!
/es/traslado-aeropuerto            /es/${esS.svcAirport}                    301!
`);

if (stale.length) console.log('✖ ' + stale.length + ' fichier(s) obsolete(s) supprime(s) : ' + stale.slice(0,6).join(', ') + (stale.length>6?' …':''));
const indexable = all.filter((p) => !p.noindex).length;
console.log(`✔ ${all.length} pages générées (${LOCALES.map((L) => `${L.code}: ${pagesFor(L).length}`).join(', ')})`);
console.log(`✔ sitemap.xml — ${indexable} URL indexables avec alternates hreflang`);
console.log('✔ robots.txt, llms.txt, site.webmanifest, img/favicon.svg, _headers, _redirects');
