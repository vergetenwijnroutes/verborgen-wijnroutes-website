// Vercel-functie: /api/post-beeld
//
// Maakt een Instagram-beeld (1080 × 1350, PNG) in de huisstijl "Het Reisblad":
// krantenpapier, label in mono met haarlijn, grote kop in Newsreader met een
// cursief accent in Kallmet-rood, optioneel een korte tekstregel, en de foto als
// licht gekantelde afdruk met bijschrift "Fig. 1 …" op de witte rand.
//
// Querystring:
//   titel       verplicht   kop in drukinkt
//   foto        verplicht   absolute https-URL van een afbeelding op verborgenwijnroutes.nl
//   bijschrift  verplicht   tekst na "Fig. 1" (foto's altijd met bijschrift)
//   label       optioneel   klein in hoofdletters bovenaan, met lijn eronder
//   accent      optioneel   cursief in Kallmet-rood, onder de titel
//   tekst       optioneel   korte tekstregel onder de kop
//   stijl       optioneel   "slide" = carrouselslide (foto recht over de volle breedte)
//   nummer      optioneel   alleen bij stijl=slide: groot rood cijfer boven de kop (bijv. 01)
//   fig         optioneel   nummer achter "Fig." (standaard 1)
//   punt        optioneel   alleen bij stijl=slide, 2 tot 4 keer: "Kop|uitleg"; alle punten op één slide, zonder foto
//
// Vaste JPG-link: /social/<code>/slide.jpg (rewrite in vercel.json), met als code de hele querystring in base64url.
// Zelfde beeld, maar als JPEG en zonder querystring; voor Buffer/Facebook, dat over de gewone link viel (dec. 2026).
//
// Bij stijl=slide zijn foto en bijschrift niet verplicht: zonder foto komt er alleen tekst.
//
// Voorbeeld:
//   /api/post-beeld?label=Nieuw&titel=Wijn%20in&accent=Tirana&bijschrift=Wijnbar%20Vena%2C%20Tirana.
//     &foto=https%3A%2F%2Fverborgenwijnroutes.nl%2F_astro%2F…
//
// Deze functie draait los van de statische Astro-build en raakt de site en de
// gereserveerde paden (/reis/, /data/, /images/) niet. Foto's uit die paden
// (reisconcepten van klanten) en uit /api/ zelf worden geweigerd.

import { readFileSync } from 'node:fs';
import { ImageResponse } from '@vercel/og';
import sharp from 'sharp';

const BREEDTE = 1080;
const HOOGTE = 1350;

// Huisstijl (zie src/styles/global.css)
const KLEUR = {
  papier: '#F4F0E8',
  inkt: '#1E1C19',
  inktZacht: '#3D3934',
  rood: '#8E2B22',
  potlood: '#8A857C',
  olijf: '#5C5F48',
  afdruk: '#FBF9F4',
};

const TOEGESTANE_HOSTS = new Set(['verborgenwijnroutes.nl', 'www.verborgenwijnroutes.nl']);
const GEWEIGERDE_PADEN = ['/reis/', '/data/', '/images/', '/api/'];
const MAX_FOTO_BYTES = 15 * 1024 * 1024;
const MAX_DOORVERWIJZINGEN = 3;

const MAX_LENGTE = { label: 48, titel: 90, accent: 60, tekst: 180, bijschrift: 70 } as const;

// ---------- Lettertypes (Fontsource, statische woff: Satori leest geen woff2) ----------

const lettertype = (pakket: string, bestand: string) =>
  readFileSync(new URL(`../node_modules/@fontsource/${pakket}/files/${bestand}`, import.meta.url));

// latin-ext (š, ć, č) heeft een eigen naam nodig: Satori valt alleen per familie terug, niet per bestand
const fonts = [
  ...['latin', 'latin-ext'].flatMap((subset) => [
    { name: subset === 'latin' ? 'Newsreader' : 'Newsreader Ext', weight: 400, style: 'normal', data: lettertype('newsreader', `newsreader-${subset}-400-normal.woff`) },
    { name: subset === 'latin' ? 'Newsreader' : 'Newsreader Ext', weight: 400, style: 'italic', data: lettertype('newsreader', `newsreader-${subset}-400-italic.woff`) },
    { name: subset === 'latin' ? 'IBM Plex Mono' : 'IBM Plex Mono Ext', weight: 400, style: 'normal', data: lettertype('ibm-plex-mono', `ibm-plex-mono-${subset}-400-normal.woff`) },
    { name: subset === 'latin' ? 'IBM Plex Mono' : 'IBM Plex Mono Ext', weight: 500, style: 'normal', data: lettertype('ibm-plex-mono', `ibm-plex-mono-${subset}-500-normal.woff`) },
  ]),
] as const;

// ---------- Hulpjes ----------

class Fout extends Error {
  status: number;
  constructor(status: number, bericht: string) {
    super(bericht);
    this.status = status;
  }
}

type Stijl = Record<string, string | number>;
type Knoop = { type: string; props: { style?: Stijl; children?: unknown; [sleutel: string]: unknown } };

// Een element zonder JSX, in de vorm die Satori verwacht
const h = (type: string, props: Knoop['props'], ...children: unknown[]): Knoop => ({
  type,
  props: { ...props, children: children.length === 1 ? children[0] : children },
});

function veld(params: URLSearchParams, naam: keyof typeof MAX_LENGTE, verplicht: boolean): string {
  const waarde = (params.get(naam) ?? '').replace(/\s+/g, ' ').trim();
  if (!waarde && verplicht) throw new Fout(400, `Parameter "${naam}" ontbreekt.`);
  if (waarde.length > MAX_LENGTE[naam]) {
    throw new Fout(400, `Parameter "${naam}" is te lang (maximaal ${MAX_LENGTE[naam]} tekens).`);
  }
  return waarde;
}

function controleerFotoUrl(invoer: string): URL {
  let url: URL;
  try {
    url = new URL(invoer);
  } catch {
    throw new Fout(400, 'Parameter "foto" is geen geldige absolute URL.');
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !TOEGESTANE_HOSTS.has(url.hostname)) {
    throw new Fout(400, 'Alleen foto\'s van https://verborgenwijnroutes.nl zijn toegestaan.');
  }
  let pad: string;
  try {
    pad = decodeURIComponent(url.pathname).toLowerCase();
  } catch {
    throw new Fout(400, 'Parameter "foto" heeft een ongeldig pad.');
  }
  if (GEWEIGERDE_PADEN.some((p) => pad.startsWith(p) || pad === p.slice(0, -1))) {
    throw new Fout(400, 'Foto\'s uit /reis/, /data/, /images/ en /api/ zijn niet toegestaan.');
  }
  return url;
}

// Haalt de foto op; doorverwijzingen worden alleen gevolgd binnen verborgenwijnroutes.nl
async function haalFoto(url: URL): Promise<Buffer> {
  let huidig = url;
  for (let stap = 0; stap <= MAX_DOORVERWIJZINGEN; stap++) {
    let antwoord: Response;
    try {
      antwoord = await fetch(huidig, { redirect: 'manual', signal: AbortSignal.timeout(10_000) });
    } catch {
      throw new Fout(502, 'De foto kon niet worden opgehaald.');
    }
    if (antwoord.status >= 300 && antwoord.status < 400) {
      const locatie = antwoord.headers.get('location');
      if (!locatie) throw new Fout(502, 'De foto verwijst door zonder adres.');
      huidig = controleerFotoUrl(new URL(locatie, huidig).href);
      continue;
    }
    if (!antwoord.ok) throw new Fout(400, `De foto kon niet worden opgehaald (status ${antwoord.status}).`);
    if (!(antwoord.headers.get('content-type') ?? '').startsWith('image/')) {
      throw new Fout(400, 'De URL in "foto" is geen afbeelding.');
    }
    if (Number(antwoord.headers.get('content-length') ?? 0) > MAX_FOTO_BYTES) {
      throw new Fout(400, 'De foto is te groot.');
    }
    const data = Buffer.from(await antwoord.arrayBuffer());
    if (data.byteLength > MAX_FOTO_BYTES) throw new Fout(400, 'De foto is te groot.');
    return data;
  }
  throw new Fout(400, 'De foto verwijst te vaak door.');
}

// Satori leest geen WebP/AVIF (de site levert die wel): altijd omzetten naar JPEG
async function naarDataUri(data: Buffer): Promise<string> {
  try {
    const jpeg = await sharp(data)
      .rotate()
      .resize(1400, 1400, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: KLEUR.afdruk })
      .jpeg({ quality: 88, mozjpeg: true })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
  } catch {
    throw new Fout(400, 'De foto kon niet worden gelezen.');
  }
}

// ---------- Maatvoering ----------

const TEKSTBREEDTE = BREEDTE - 2 * 84;
const MIN_FOTOVLAK = 560; // ruimte die minstens overblijft voor de afdruk (incl. marges)

// Ruwe schatting van het aantal regels (gemiddelde letterbreedte in em)
function regels(tekst: string, grootte: number, letterbreedte: number, breedte = TEKSTBREEDTE): number {
  if (!tekst) return 0;
  const perRegel = Math.max(8, Math.floor(breedte / (grootte * letterbreedte)));
  let aantal = 1;
  let lengte = 0;
  for (const woord of tekst.split(' ')) {
    const nieuw = lengte ? lengte + 1 + woord.length : woord.length;
    if (nieuw > perRegel && lengte) {
      aantal++;
      lengte = woord.length;
    } else lengte = nieuw;
  }
  return aantal;
}

// Kies de grootste kop (en tekstregel) waarbij de foto genoeg ruimte houdt
function maatvoering(o: { label: string; titel: string; accent: string; tekst: string }) {
  for (const [kop, tekst] of [
    [112, 36],
    [100, 36],
    [88, 34],
    [76, 32],
    [66, 30],
  ] as const) {
    const hoogte =
      80 +
      (o.label ? 24 * 1.5 + 22 + 2 + 56 : 0) +
      (regels(o.titel, kop, 0.47) + regels(o.accent, kop, 0.44)) * kop * 1.04 +
      (o.tekst ? 30 + regels(o.tekst, tekst, 0.46, 860) * tekst * 1.38 : 0);
    if (HOOGTE - hoogte >= MIN_FOTOVLAK || kop === 66) return { kop, tekst };
  }
  return { kop: 66, tekst: 30 };
}

// ---------- Opmaak ----------

function beeld(o: { label: string; titel: string; accent: string; tekst: string; bijschrift: string; foto: string }) {
  const maat = maatvoering(o);
  const kopStijl: Stijl = {
    fontFamily: 'Newsreader, Newsreader Ext',
    fontWeight: 400,
    fontSize: maat.kop,
    lineHeight: 1.04,
    letterSpacing: '-0.022em',
  };

  return h(
    'div',
    {
      style: {
        width: BREEDTE,
        height: HOOGTE,
        display: 'flex',
        flexDirection: 'column',
        padding: '80px 84px 0',
        backgroundColor: KLEUR.papier,
        color: KLEUR.inkt,
        fontFamily: 'Newsreader, Newsreader Ext',
      },
    },
    // Label met haarlijn
    o.label
      ? h(
          'div',
          {
            style: {
              display: 'flex',
              paddingBottom: 22,
              borderBottom: `2px solid ${KLEUR.inkt}`,
              fontFamily: 'IBM Plex Mono, IBM Plex Mono Ext',
              fontWeight: 500,
              fontSize: 24,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: KLEUR.olijf,
            },
          },
          o.label,
        )
      : null,
    // Kop
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', marginTop: o.label ? 56 : 0 } },
      h('div', { style: { ...kopStijl, color: KLEUR.inkt } }, o.titel),
      o.accent ? h('div', { style: { ...kopStijl, fontStyle: 'italic', color: KLEUR.rood } }, o.accent) : null,
    ),
    // Korte tekstregel
    o.tekst
      ? h(
          'div',
          { style: { marginTop: 30, maxWidth: 860, fontSize: maat.tekst, lineHeight: 1.38, color: KLEUR.inktZacht } },
          o.tekst,
        )
      : null,
    // Foto als afdruk: vult de resterende ruimte
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexGrow: 1,
          flexShrink: 1,
          minHeight: 0,
          justifyContent: 'center',
          padding: '56px 0 84px',
        },
      },
      h(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            width: 640,
            height: '100%',
            padding: '20px 20px 0',
            backgroundColor: KLEUR.afdruk,
            transform: 'rotate(-2.5deg)',
            boxShadow: '0 2px 4px rgba(30,28,25,0.14), 0 26px 44px -22px rgba(30,28,25,0.45)',
          },
        },
        h(
          'div',
          { style: { display: 'flex', flexGrow: 1, minHeight: 0, backgroundColor: '#EBE5D9' } },
          h('img', { src: o.foto, style: { width: '100%', height: '100%', objectFit: 'cover' } }),
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              gap: 14,
              padding: '18px 2px 24px',
              fontFamily: 'IBM Plex Mono, IBM Plex Mono Ext',
              fontSize: 21,
              lineHeight: 1.35,
              color: KLEUR.potlood,
            },
          },
          h('span', { style: { flexShrink: 0, fontWeight: 500, color: KLEUR.inkt } }, 'Fig. 1'),
          h('span', { style: { flexGrow: 1, flexShrink: 1, minWidth: 0 } }, o.bijschrift),
        ),
      ),
    ),
  );
}

// Carrouselslide (stijl=slide, dec. 2026, keuze Stijn): rustiger dan de afdruk.
// Label met haarlijn, optioneel een groot cursief cijfer in Kallmet-rood, kop en korte tekst,
// en de foto recht (niet gekanteld) over de volle breedte in een witte rand met "Fig. n".
// Geen slidenummer en geen tekst onderaan.
function slide(o: { label: string; titel: string; accent: string; tekst: string; bijschrift: string; foto: string; nummer: string; fig: string }) {
  const kop = o.nummer ? 84 : regels(o.titel, 104, 0.47) + regels(o.accent, 104, 0.44) > 4 ? 88 : 104;
  const kopStijl: Stijl = { fontFamily: 'Newsreader, Newsreader Ext', fontWeight: 400, fontSize: kop, lineHeight: 1.06, letterSpacing: '-0.02em' };
  return h(
    'div',
    {
      style: {
        width: BREEDTE,
        height: HOOGTE,
        display: 'flex',
        flexDirection: 'column',
        padding: '88px 88px 0',
        backgroundColor: KLEUR.papier,
        color: KLEUR.inkt,
        fontFamily: 'Newsreader, Newsreader Ext',
      },
    },
    o.label
      ? h(
          'div',
          {
            style: {
              display: 'flex',
              paddingBottom: 26,
              borderBottom: `2px solid ${KLEUR.inkt}`,
              fontFamily: 'IBM Plex Mono, IBM Plex Mono Ext',
              fontWeight: 500,
              fontSize: 24,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: KLEUR.olijf,
            },
          },
          o.label,
        )
      : null,
    o.nummer
      ? h(
          'div',
          { style: { display: 'flex', marginTop: 10, marginLeft: -6, fontFamily: 'Newsreader, Newsreader Ext', fontStyle: 'italic', fontSize: 240, lineHeight: 1, color: KLEUR.rood } },
          o.nummer,
        )
      : null,
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', marginTop: o.nummer ? 18 : 56 } },
      h('div', { style: { ...kopStijl, color: KLEUR.inkt } }, o.titel),
      o.accent ? h('div', { style: { ...kopStijl, fontStyle: 'italic', color: KLEUR.rood } }, o.accent) : null,
    ),
    o.tekst
      ? h('div', { style: { display: 'flex', marginTop: 22, maxWidth: 864, fontSize: o.nummer ? 40 : 38, lineHeight: 1.38, color: KLEUR.inktZacht } }, o.tekst)
      : null,
    o.foto
      ? h(
      'div',
      { style: { display: 'flex', flexGrow: 1, flexShrink: 1, minHeight: 0, padding: '48px 0 88px' } },
      h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', width: '100%', height: '100%', padding: '18px 18px 0', backgroundColor: KLEUR.afdruk } },
        h(
          'div',
          { style: { display: 'flex', flexGrow: 1, minHeight: 0, backgroundColor: '#EBE5D9' } },
          h('img', { src: o.foto, style: { width: '100%', height: '100%', objectFit: 'cover' } }),
        ),
        h(
          'div',
          { style: { display: 'flex', gap: 14, padding: '18px 0 22px', fontFamily: 'IBM Plex Mono, IBM Plex Mono Ext', fontSize: 22, lineHeight: 1.35, color: KLEUR.potlood } },
          h('span', { style: { flexShrink: 0, fontWeight: 500, color: KLEUR.inkt } }, `Fig. ${o.fig || '1'}`),
          h('span', { style: { flexGrow: 1, flexShrink: 1, minWidth: 0 } }, o.bijschrift),
        ),
      ),
    )
      : null,
  );
}

// Alle punten op één slide (dec. 2026, op verzoek van Stijn): alleen tekst, geen foto.
function puntenSlide(o: { label: string; punten: { kop: string; tekst: string }[] }) {
  const krap = o.punten.length > 3 || o.punten.some((p) => p.kop.length > 22);
  return h(
    'div',
    { style: { width: BREEDTE, height: HOOGTE, display: 'flex', flexDirection: 'column', padding: '88px 88px 56px', backgroundColor: KLEUR.papier, color: KLEUR.inkt, fontFamily: 'Newsreader, Newsreader Ext' } },
    h(
      'div',
      { style: { display: 'flex', paddingBottom: 26, borderBottom: `2px solid ${KLEUR.inkt}`, fontFamily: 'IBM Plex Mono, IBM Plex Mono Ext', fontWeight: 500, fontSize: 24, letterSpacing: '0.12em', textTransform: 'uppercase', color: KLEUR.olijf } },
      o.label,
    ),
    ...o.punten.map((p, i) =>
      h(
        'div',
        { style: { display: 'flex', flexGrow: 1, flexBasis: 0, alignItems: 'center', borderTop: i ? '1px solid #CFC8BA' : '0px solid #CFC8BA' } },
        h('div', { style: { display: 'flex', flexShrink: 0, width: 220, fontStyle: 'italic', fontSize: krap ? 130 : 160, lineHeight: 1, color: KLEUR.rood } }, String(i + 1).padStart(2, '0')),
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', width: 684 } },
          h('div', { style: { fontSize: krap ? 52 : 68, lineHeight: 1.06, letterSpacing: '-0.02em' } }, p.kop),
          h('div', { style: { marginTop: 18, fontSize: krap ? 34 : 40, lineHeight: 1.36, color: KLEUR.inktZacht } }, p.tekst),
        ),
      ),
    ),
  );
}

// ---------- Handler ----------

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get('code') ?? url.pathname.match(/^\/social\/([\w-]+)\/slide\.jpg$/)?.[1] ?? '';
    const params = code ? new URLSearchParams(Buffer.from(code, 'base64url').toString('utf8')) : url.searchParams;
    const isSlide = params.get('stijl') === 'slide';
    const punten = isSlide
      ? params.getAll('punt').slice(0, 4).map((p) => {
          const [kop = '', ...rest] = p.replace(/\s+/g, ' ').split('|');
          return { kop: kop.trim().slice(0, 40), tekst: rest.join('|').trim().slice(0, 130) };
        }).filter((p) => p.kop)
      : [];
    const fotoParam = (params.get('foto') ?? '').trim();
    const invoer = {
      label: veld(params, 'label', false),
      titel: veld(params, 'titel', punten.length < 2),
      accent: veld(params, 'accent', false),
      tekst: veld(params, 'tekst', false),
      bijschrift: veld(params, 'bijschrift', !isSlide || (!!fotoParam && punten.length < 2)),
    };
    if (!fotoParam && !isSlide) throw new Fout(400, 'Parameter "foto" ontbreekt.');
    const foto = fotoParam && punten.length < 2 ? await naarDataUri(await haalFoto(controleerFotoUrl(fotoParam))) : '';

    const nummer = (params.get('nummer') ?? '').trim().slice(0, 3);
    const fig = (params.get('fig') ?? '1').replace(/[^0-9]/g, '').slice(0, 2) || '1';
    const opmaak = punten.length >= 2
      ? puntenSlide({ label: invoer.label, punten })
      : isSlide
        ? slide({ ...invoer, foto, nummer, fig })
        : beeld({ ...invoer, foto });
    const afbeelding = new ImageResponse(opmaak as never, {
      width: BREEDTE,
      height: HOOGTE,
      fonts: fonts as never,
      headers: {
        'cache-control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
        'content-disposition': 'inline; filename="verborgen-wijnroutes-post.png"',
        'x-robots-tag': 'noindex',
      } as never,
    });
    // Eerst volledig renderen, zodat een fout een nette 500 geeft in plaats van een kapotte PNG
    const png = await afbeelding.arrayBuffer();
    if (code) {
      const jpg = await sharp(Buffer.from(png)).flatten({ background: KLEUR.papier }).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer();
      return new Response(new Uint8Array(jpg), {
        status: 200,
        headers: {
          'content-type': 'image/jpeg',
          'content-length': String(jpg.byteLength),
          'cache-control': 'public, max-age=86400, s-maxage=2592000',
          'x-robots-tag': 'noindex',
        },
      });
    }
    return new Response(png, { status: 200, headers: afbeelding.headers });
  } catch (fout) {
    const status = fout instanceof Fout ? fout.status : 500;
    const bericht = fout instanceof Fout ? fout.message : 'Er ging iets mis bij het maken van het beeld.';
    if (!(fout instanceof Fout)) console.error(fout);
    return new Response(`${bericht}\n`, {
      status,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
    });
  }
}
