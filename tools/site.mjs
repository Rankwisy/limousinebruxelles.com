/** Constantes globales, indépendantes de la langue. */
export const SITE = {
  name: 'Aurum — Limousine Bruxelles',   // marque complète (lockup)
  brand: 'Aurum',                        // nom court, pour les textes courants
  domain: 'https://limousinebruxelles.com',
  domainFr: 'https://limousinebruxelles.be',  // le français est servi sur le .be
  email: 'info@limousinebruxelles.com',
  phone: '(+32) 48 900 15 30',             // affichage, identique dans les trois langues
  phoneHref: '+32489001530',               // href tel: et schema.org (format E.164)
  logo: 'img/logo-limousine-bruxelles.png',
};

/* Photographies : identifiant Unsplash, ou { local } pour un fichier du site. */
export const PHOTOS = {
  hero:        'photo-1610099610040-ab19f3a5ec35',
  classeS:     'photo-1692632146184-08b6f4828a23',
  classeV:     'photo-1765461734605-34657fa04db2',
  minibus:     { local: 'img/minibus-bruxelles', w: 1600, h: 1195 },
  autocar:     { local: 'img/autocar-vip-bruxelles', w: 1600, h: 1195 },
  autocarGP:   { local: 'img/autocar-grand-place-bruxelles', w: 1600, h: 1195 },
  autocarInt:  { local: 'img/autocar-interieur', w: 1600, h: 1195 },
  cuir:        'photo-1652860316277-370ca5b1b1df',
  chauffeur:   'photo-1558222209-134191edfe0d',
  mariage:     'photo-1765292783735-9ec7213b1df1',
  aeroport:    'photo-1553619948-505cc1cdc320',
  evenement:   'photo-1540575467063-178a50c2df87',
  groupe:      'photo-1758539449328-1b4c0e8c287e',
  bruxelles:   'photo-1573299867162-6e895f64bf23',
  nuit:        'photo-1774550010075-af560fe7f732',
};
