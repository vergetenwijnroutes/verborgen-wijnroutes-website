// Centrale gegevens van de site. Pas hier aan, niet in losse componenten.

export const site = {
  naam: 'Verborgen Wijnroutes',
  url: 'https://verborgenwijnroutes.nl',
  omschrijving:
    'Persoonlijke wijnreizen op maat naar bijzondere, minder bekende wijngebieden. Kleine wijnhuizen, lokale druiven en de keuken eromheen. Zelf ontdekt door Stijn.',
  oprichter: 'Stijn',
  // Volledige naam, voor structured data (auteur). Op de pagina's zelf blijft het "Stijn".
  oprichterVolledig: 'Stijn Hofland',
  email: 'info@verborgenwijnroutes.nl',
  instagram: 'https://www.instagram.com/verborgenwijnroutes/',
  // Facebook-pagina (structured data). Komt er een gebruikersnaam, dan hier de korte link zetten.
  facebook: 'https://www.facebook.com/profile.php?id=61597401926313',
  // Persoonlijk profiel van Stijn (structured data en Mijn verhaal).
  linkedin: 'https://www.linkedin.com/in/stijnhofland/',
  whatsapp: 'https://wa.me/31614292651',
  // KvK-nummer; leeg laten tot het bekend is.
  kvk: '42231205',
  // Postadres (voor het herroepingsformulier); leeg laten tot het bekend is.
  adres: '',
};

// Het bestaande Google Form (Google Forms → Sheets → n8n). Inhoud nooit aanpassen.
export const aanvraagFormulier =
  'https://docs.google.com/forms/d/e/1FAIpQLScY1gTmNCSi786n6iRpODb1UhbMeaeZk7QUMHH05STc2PkpSA/viewform';

// Vooraf invullen van de bestemmingsvraag in het Google Form.
// De waarde moet exact gelijk zijn aan de antwoordoptie in het formulier.
export const bestemmingVeld = 'entry.1648549759';
export const bestemmingOpties = {
  tirana: 'Tirana, Albanië (live)',
  kreta: 'Kreta, Griekenland (komt eraan)',
  split: 'Split, Kroatië (komt eraan)',
} as Record<string, string>;

/** Link naar het aanvraagformulier, met de bestemming al ingevuld als die bekend is. */
export function aanvraagLink(route?: string): string {
  const optie = route ? bestemmingOpties[route] : undefined;
  if (!optie) return aanvraagFormulier;
  const params = new URLSearchParams({ usp: 'pp_url', [bestemmingVeld]: optie });
  return `${aanvraagFormulier}?${params.toString()}`;
}

export const navigatie = [
  { label: 'Wijnroutes', href: '/wijnroutes' },
  { label: 'Inspiratie', href: '/inspiratie' },
  { label: 'Mijn verhaal', href: '/mijn-verhaal' },
];

// Statistieken (GA4) en advertenties (Meta Pixel). Laden pas na toestemming via de cookiebanner.
// Staat `actief` op false, dan verschijnt de banner alleen als voorbeeld met ?cookies=voorbeeld in de url.
export const tracking = {
  actief: true,
  ga4: 'G-LDPQ3PLMXF', // meet-ID, begint met G-
  metaPixel: '1050700234753764', // Pixel-ID uit Meta Events Manager
};
