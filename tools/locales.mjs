/** Assemble les deux bundles de langue et les outils de liens inter-langues. */
import fr from './locale-fr.mjs';
import en from './locale-en.mjs';
import es from './locale-es.mjs';
import { LANDINGS as frLandings, VEHICLES as frVehicles, LEGAL as frLegal } from './locale-fr-pages.mjs';
import { LANDINGS as enLandings, VEHICLES as enVehicles } from './locale-en-pages.mjs';
import { LEGAL as enLegal } from './locale-en-legal.mjs';
import { HUBS as frHubs } from './locale-fr-hubs.mjs';
import { HUBS as enHubs } from './locale-en-hubs.mjs';
import { LANDINGS as esLandings, VEHICLES as esVehicles } from './locale-es-pages.mjs';
import { LEGAL as esLegal } from './locale-es-legal.mjs';
import { HUBS as esHubs } from './locale-es-hubs.mjs';

fr.landings = frLandings;
fr.vehicles = frVehicles;
fr.legal = frLegal;
fr.hubs = frHubs;

en.landings = enLandings;
en.vehicles = enVehicles;
en.legal = enLegal;
en.hubs = enHubs;

es.landings = esLandings;
es.vehicles = esVehicles;
es.legal = esLegal;
es.hubs = esHubs;

/** Préfixe pour remonter à la racine depuis une page de cette langue. */
for (const L of [fr, en, es]) L.up = L.base ? '../' : '';

// L'ordre fixe le x-default : l'anglais en premier.
export const LOCALES = [en, fr, es];
export const BY_CODE = { fr, en, es };

/** Lien vers une page de la même langue. */
export const link = (L, key) => L.slugs[key] || key;

/** Lien vers la même page dans l'autre langue. */
export function crossLink(from, to, key) {
  const slug = to.slugs[key] || 'index.html';
  return from.base ? `${from.up}${to.base}${slug}` : `${to.base}${slug}`;
}

/** Clé de page à partir d'un slug (pour retrouver l'équivalent dans l'autre langue). */
export function keyOf(L, slug) {
  return Object.keys(L.slugs).find((k) => L.slugs[k] === slug);
}

/** URL absolue canonique : toujours le .com, c'est elle que Google indexe. */
export const absUrl = (L, slug) =>
  `https://limousinebruxelles.com/${L.base}${slug === 'index.html' ? '' : slug}`;

/** URL publique montrée aux visiteurs, utilisée par le sélecteur de langue :
 *  le français vit sur le .be, l'anglais et l'espagnol sur le .com.
 *  Absolue à dessein : un lien relatif depuis le .be y resterait, et cliquer
 *  « English » renvoyait vers la version française. */
export function publicUrl(L, slug) {
  const s = slug === 'index.html' ? '' : slug;
  return L.code === 'fr'
    ? `https://limousinebruxelles.be/${s}`
    : `https://limousinebruxelles.com/${L.base}${s}`;
}

/** Versions hreflang d'une page : seules les langues qui la possèdent ; x-default = la première. */
export function alternates(key) {
  const have = LOCALES.filter((o) => o.slugs[key]);
  return {
    alts: have.map((o) => [o.lang, absUrl(o, o.slugs[key])]),
    xdefault: absUrl(have[0], have[0].slugs[key]),
  };
}
