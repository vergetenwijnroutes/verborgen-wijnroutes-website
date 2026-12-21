# Verborgen Wijnroutes — publieke website

Projectcontext voor Claude Code. Dit bestand legt de afspraken vast die met Stijn (oprichter) zijn gemaakt. Lees dit voordat je iets bouwt of wijzigt.

## Werkwijze

- **Eerst bespreken, dan bouwen.** Stijn bepaalt het tempo. Bouw geen pagina's, componenten of content tot daar expliciet om gevraagd wordt.
- Communicatie met Stijn in het Nederlands.
- Geen generieke template- of "AI-website"-uitstraling. Elk ontwerp- en tekstbesluit moet persoonlijk en onderscheidend zijn.

## Merk

- **Positionering (aangescherpt, oktober 2026):** Verborgen Wijnroutes helpt wijnliefhebbers bijzondere, minder bekende wijngebieden te ontdekken via persoonlijke wijnreizen op maat. Focus: onbekende en verrassende wijngebieden; kleinschalige wijnhuizen en persoonlijke ontmoetingen met wijnmakers; lokale druivenrassen, authentieke wijnen en wijntradities; gastronomie, cultuur en omgeving; persoonlijk samengestelde reisconcepten die aansluiten bij wensen en wijnvoorkeuren. De Balkan blijft belangrijk in het aanbod, maar is **niet** meer de centrale positionering: merkteksten (header, footer, meta, structured data) niet aan één regio binden, zodat later andere wijngebieden passen. Kern van de site blijft hetzelfde; alleen op plekken aanscherpen, in overleg. Doorgevoerd: header-bovenregel, footer, standaard meta-omschrijving, homepage-label, homepage-intro (wijnmaker die zelf inschenkt, druiven, keuken), "wensen en wijnvoorkeuren" in werkwijze en overzicht, homepage-SEO "onbekende wijngebieden".
- Hoofdmerk: **Verborgen Wijnroutes**. Stijn is het gezicht en de stem, maar de site is geen persoonlijke portfolio.
- Toon: persoonlijk, veel vanuit "ik". Kernverhaal: Stijn is die ene vriend die er al is geweest, de wijn heeft geproefd, de mensen kent en je helpt er een mooie reis van te maken.
- Gevoel: premium, warm, authentiek, avontuurlijk, persoonlijk. Niet elitair, geen cliché-luxe, geen standaard wijnwebsite.
- Ontwerprichting (gekozen): **"Het Reisblad"** — redactioneel, als een onafhankelijk reis- en wijnblad. Spaarzaam aangevuld met elementen uit "De Kronkelweg": de kronkelende rode lijn uit het logo, getekende kaarten, een handgeschreven accent voor Stijns notities, eventueel kleine routelabels. Nooit scrapbook of journal-template.
  - Kleuren: krantenpapier `#F4F0E8`, drukinkt `#1E1C19`, Kallmet-rood `#8E2B22` (enige accent), potloodgrijs `#8A857C`, olijfgrijs `#5C5F48`. Tokens staan in `src/styles/global.css`.
  - Typografie: Newsreader (koppen en lopende tekst), IBM Plex Mono (labels, datelines, bijschriften), Caveat als tijdelijke vervanger voor Stijns eigen handschrift. Zelf gehost via Fontsource (geen Google Fonts-verzoeken).
  - Foto's altijd met bijschrift (Fig. n), nooit tekst over een foto, geen afgeronde hoeken.
  - Animatie subtiel: fade-in, rode lijn die zich tekent, hover op routes; alles uit bij `prefers-reduced-motion`.
- Het design-concept van het reisconcept-project (`docs/design-concept.md` in `verborgen-wijnroutes-reisconcept`) is inspiratie voor de merkwereld, **niet** één-op-één overnemen.
- Logo: bestaat (lijntekening in cirkel: wijngaardheuvels, kronkelende weg, cipres, druivenblad; groen op crème). Origineel bestand in hoge resolutie/vector nog aan te leveren.
- Beeld: eigen fotografie heeft voorkeur boven stock. AI-visuals zijn toegestaan voor illustraties (bijv. kaarten), niet als nep-"echte" foto's van plekken. Alleen beeld gebruiken waarvan de licentie/toestemming duidelijk is.

## Taal

- Uitsluitend Nederlands, ook in de toekomst. Geen i18n, geen `/nl/`-prefix, geen hreflang.
- `lang="nl"`, `og:locale` `nl_NL`, datums en bedragen in Nederlandse notatie.
- SEO gericht op Nederlandse zoekers (bijv. "wijnreis Albanië").

## Architectuur

- Framework: **Astro** (statisch, SEO-vriendelijk, content collections met schema-validatie). Hosting: **Vercel**.
- URL's **zonder** slash aan het eind (op verzoek van Stijn, oktober 2026): `/wijnroutes/tirana`, `/inspiratie`, `/privacy`. Alleen de homepage is `/`. Astro: `trailingSlash: 'never'`, `build.format: 'file'`; canonical via `schoonPad()` in `src/lib/pad.ts`. `vercel.json`: `cleanUrls` en een 301 van elke URL met slash naar de versie zonder, **behalve** de gereserveerde paden `/reis/`, `/data/`, `/images/` (die horen bij het reisconcept-project en blijven ongemoeid). Bij livegang testen dat `/reis/ed-ohrid/` nog werkt.
- Privacypagina: `verborgenwijnroutes.nl/privacy` (zo vermeld in de algemene voorwaarden).
- Sitemap (vastgesteld):
  ```
  /
  ├── /wijnroutes/            overzicht — het hart van de site
  │   ├── /tirana/            actief
  │   ├── /kreta/             binnenkort (was Lefkas)
  │   └── /split/             binnenkort
  ├── /inspiratie/
  │   └── /[artikel]/
  └── /mijn-verhaal/
  Footer-only: /privacy (live), /algemene-voorwaarden (live), /herroepingsformulier (live). 404-pagina live (`src/pages/404.astro`: "Deze weg loopt dood.", getekende doodlopende kronkelweg met slagboom en wegwijzer, daarna een wegwijzer naar routes/inspiratie/home; noindex).
  ```
- Navigatie: logo · Wijnroutes · Inspiratie · Mijn verhaal · knop "Vraag jouw wijnreis aan" (→ Google Form).
- Footer: blok "Volg mee" (dec. 2026, keuze Stijn: alleen Instagram en Facebook, op beide dezelfde content, regel "De beste tips en mooiste foto's"; schakelaar `toonVolg` in `SiteFooter.astro`), routes, Inspiratie, Mijn verhaal, contact (e-mail, WhatsApp via `wa.me`-link; Instagram alleen als het blok uit staat), Privacy.
- Paginaopbouw per pagina is besproken en vastgesteld (zie gespreksverslag); kern: elke pagina stuurt naar een wijnroute, de routepagina is de plek van de aanvraag.
- Routepagina toont de *smaak* van een route, niet het *plan*: geen volledige dagplanning, geen klantprijzen.
- Content als bestanden in de repo, **geen CMS**. Eén template voor routes, één voor inspiratieartikelen; nieuwe content verschijnt automatisch in overzichten, sitemap en koppelingen.
- Route-status: `actief` | `binnenkort` | `gearchiveerd`. Status bepaalt CTA en zichtbaarheid; gearchiveerde routes blijven bereikbaar of krijgen een redirect (nooit zomaar 404). Maximaal ~5 routes tegelijk.

## /reis/ — bestaand systeem, NIET aanraken

- Persoonlijke klantreisconcepten draaien in de aparte repository `vergetenwijnroutes/verborgen-wijnroutes-reisconcept` (eigen Vercel-project). Workflow: n8n → JSON → GitHub → Vercel.
- Dat project wordt **niet** verhuisd, aangepast of opnieuw gebouwd.
- Integratie (later, optie B): deze site wordt eigenaar van het domein en stuurt via rewrites door naar het reisconcept-project:
  - `/reis/*`, `/data/*`, `/images/*` → reisconcept-deployment
- Deze paden zijn dus **gereserveerd**: de publieke site gebruikt ze nooit voor eigen pagina's of assets.
- Voor de doorgestuurde paden: `X-Robots-Tag: noindex` via headers, niet in sitemap, niet in navigatie. Niet blokkeren in `robots.txt` (dan ziet Google de noindex niet).

## Domein

- `verborgenwijnroutes.nl` (geregistreerd via Google) is nog nergens aan gekoppeld. Pas koppelen als de nieuwe site klaar en getest is (inclusief `/reis/ed-ohrid/` via de rewrites).

## Aanvragen

- Klantreis: interesse in bestemming → routepagina → aanvraag → persoonlijk reisconcept op `/reis/[klant-slug]/`.
- Geen vaste vertrekdata, geen "Boek nu".
- CTA per route-status (alle naar hetzelfde Google Form, bestemming vooraf ingevuld via een Google Forms prefill-link `entry.<id>=<bestemming>`):
  - actief (Tirana): "Vraag jouw wijnreis aan"
  - binnenkort (Kreta, Split): "Laat me weten dat je interesse hebt"
- Overige CTA's: homepage/overzicht "Ontdek de wijnroutes" / "Ontdek [route]"; artikelen "Bekijk de wijnroute"; Mijn verhaal eindigt bij de routes.
- Voorbeeld-reisconcept op routepagina's: klein blok met 2–3 screenshots + uitleg ("Geen standaardprogramma. Na je aanvraag stel ik op basis van jullie wensen een persoonlijk reisconcept samen.") + link "Bekijk een voorbeeld van een persoonlijk reisconcept". Gebruik een fictief/geanonimiseerd voorbeeld, nooit een echte klant (geen namen, prijzen of herkenbare gasten).
- Het aanvraagformulier is het **bestaande Google Form** (Google Forms → Google Sheets → n8n blijft leidend). Geen eigen formulier bouwen, geen vragen wijzigen.
  - Schone link (zonder `utm_source=chatgpt.com` / `ouid`): `https://docs.google.com/forms/d/e/1FAIpQLScY1gTmNCSi786n6iRpODb1UhbMeaeZk7QUMHH05STc2PkpSA/viewform`
  - **Geen aparte `/aanvragen/`-pagina.** De aanvraag is geen hoofdonderdeel van de site; de wijnroutes zijn het hart. CTA's op homepage, routepagina's en waar relevant inspiratieartikelen linken direct naar het Google Form.
  - De aanvraag wordt op de site zelf mooi aangekondigd via een terugkerend aanvraagblok (persoonlijke noot van Stijn + "wat gebeurt er na je aanvraag" + knop).

## Status

- Homepage (`/`) is af en goedgekeurd door Stijn. Eerste vouw aangescherpt (okt. 2026): label "Persoonlijke wijnreizen op maat", intro in één zin, de tweede alinea ("Omdat ik deze plekken zelf heb bezocht…") verhuisd naar het blok "Wie zit hierachter"; Vena blijft de eerste foto (keuze Stijn). Volgende pagina's worden pas gebouwd als hij daarom vraagt.
- Homepageteksten herschreven (dec. 2026) n.a.v. feedback "leest als AI": minder "niet X, wel Y", rijtjes van drie en fragmentzinnen; teksten op basis van Stijns eigen antwoorden (opening: dacht dat er buiten de bekende wijnlanden weinig wijncultuur was; route-eisen: levende wijncultuur, eten dat bij de wijn hoort, leuke vakantieplek; qofte en qebapa; reispagina = voorpret, reserveringen regelen). Ook /mijn-verhaal herschreven (Split: farm to table bij Marin's Family Farm, in de bergen, gids vertelde het familieverhaal; WSET: aroma's, rijping, koel/warm klimaat; eerste keer Albanië; "Hoe ik reis" = een ideale dag). Nooit beweren dat Stijn elke plek in een route zelf heeft bezocht: wel dat hij in de wijnregio's is geweest en er veel heeft geproefd en gegeten. Volg het blok "AI-patronen" in de Stijlgids Verborgen Wijnroutes (Claude Doc) bij elke nieuwe tekst.
- CRO homepage (dec. 2026, op verzoek van Stijn): rode aanvraagknop (`src/components/AanvraagKnop.astro`, globale klasse `.knop`; de enige gevulde knop, alleen voor de aanvraag) in de eerste vouw met geruststelling "Vrijblijvend · binnen 2 werkdagen hoor je van mij" en "Ontdek de wijnroutes" als tekstlink; knop "Vertel me wat jullie zoeken" na Hoe ik werk; "Vraag Tirana aan" (bestemming vooraf ingevuld) bij actieve routes in de routelijst; knop onder de prijs bij het voorbeeld-reisconcept (prop `knop`, met `route` en `knopTekst`). Op mobiel een vaste aanvraagbalk onderin (`src/components/MobieleAanvraag.astro`, prop `na` = selector van de opening, knop + WhatsApp): verschijnt na de opening, verdwijnt zodra een andere rode knop, het aanvraagblok of de footer in beeld is; niet op desktop. Ook op `/wijnroutes` (dec. 2026): rode knop in de opening, per actieve route de rode knop met bestemming ingevuld naast "Ontdek …", per binnenkort-route "Laat me weten dat je interesse hebt" (rode tekstlink, bestemming ingevuld) en de vaste balk op mobiel. Ook op de routepagina's (dec. 2026): geruststelling onder de bestaande openingsknop, knop na "Plekken die ik ken" (na "Namen en adressen…"), knop onder de prijs bij het voorbeeld en de vaste balk op mobiel; alles met de bestemming ingevuld. Binnenkort-routes houden "Laat me weten dat je interesse hebt"; alleen in de smalle mobiele balk staat "Ik heb interesse".
- Routes staan in `content/wijnroutes/*.md` (schema in `src/content.config.ts`); homepage en routepagina lezen daaruit.
- `/wijnroutes/tirana/` gebouwd (template `src/pages/wijnroutes/[slug].astro`, genereert nu alleen `actief`-routes). Goedgekeurd door Stijn. Les: bij feedback op 'desktop' eerst vragen welk deel precies bedoeld is; niet op eigen initiatief goedgekeurde secties omgooien.
- Lefkas is vervangen door Kreta. `/wijnroutes/kreta/` gebouwd als binnenkort-pagina (geen foto's op binnenkort-routes, op verzoek van Stijn). Binnenkort-pagina's worden alleen gegenereerd als het bestand een `lead` heeft.
- `/wijnroutes/split/` gebouwd als binnenkort-pagina (Stijns verhaal: vriendenvakantie, wijnproeverij bij Marin's Family Farm, waar het voor hem begon; Marin leidt de proeverij zelf).
- `/wijnroutes/` (overzicht) gebouwd: opening met de foto van de wegwijzer bij Vena (Fig. 1; was eerst de overzichtskaart, keuze Stijn nov. 2026), per route een spread (Tirana met foto, binnenkort-routes met hun getekende kaart), aanvraagblok. Wacht op feedback.
- `/mijn-verhaal/` gebouwd: opening met foto Stijn, hoe het begon (Split, Marin's Family Farm), wijn en kennis (achtergrond commerciële economie en marketing, WSET Level 1, wil verder), hoe ik reis (geen overvolle programma's, authentieke tijd, leren en proeven, lekker eten), eindigt bij de routes. Goedgekeurd door Stijn.
- `/inspiratie/` gebouwd als inhoudsopgave van een blad (nieuwste artikel uitgelicht, rest genummerd), plus artikeltemplate `src/pages/inspiratie/[slug].astro` (foto's via frontmatter `fotos` met `na` = na welke tussenkop; leestijd automatisch; eindigt bij de gekoppelde route). De hoofdfoto is ook de uitgelichte afbeelding: als miniatuur in de lijsten op homepage, overzicht en "Lees ook". Structured data centraal in `src/config/structured-data.ts`: één Person (`#stijn`, naam "Stijn Hofland" via `site.oprichterVolledig`; op de pagina's zelf blijft het "Stijn") en één TravelAgency (`#organisatie`) met vast @id. `BaseLayout` maakt op elke pagina een WebPage (`#pagina`; prop `pagina` voor type CollectionPage/AboutPage, mainEntity, about, gewijzigd) en koppelt het kruimelpad (`#kruimelpad`) en de deelfoto. Artikelen: BlogPosting (`#artikel`) met author, publisher, image, dateModified (veld `bijgewerkt`) en og:type article (prop `artikel`). /inspiratie: CollectionPage + Blog (`#blog`); /wijnroutes: CollectionPage + ItemList (`#routes`); routes: TouristTrip (`#route`) met foto. Bewust geen Offer/prijzen, LocalBusiness/adres, FAQ of reviews. Person `image` = portretfoto (`stijn-portret.jpg`) op homepage en Mijn verhaal; Person `sameAs` = LinkedIn (`site.linkedin`, https://www.linkedin.com/in/stijnhofland/); organisatie `sameAs` = Instagram en de Facebook-pagina (`site.facebook`, nu de link met id; korte gebruikersnaam kan Stijn nog niet instellen, later vervangen). WSET Level 1 alleen in de structured data (hasCredential) en op Mijn verhaal, nergens anders (keuze Stijn). LinkedIn ook zichtbaar op Mijn verhaal ("Mijn achtergrond op LinkedIn"). Onder elk artikel een klein auteursblok (portretfoto `stijn-portret.jpg`, aangeleverd door Stijn, "Stijn Hofland", één zin, links Mijn verhaal en LinkedIn); bewust bescheiden houden. Eerste drie artikelen, focus Tirana: lokale druiven Albanië, drie wijntips Tirana, wijnreis buiten de bekende plekken. Teksten door Claude geschreven op basis van Stijns input; eerste feedbackronde verwerkt (druiven als vormgegeven register, geen strepen boven tussenkoppen). Stijn wil geen gedachtestreepjes (—) in lopende tekst. Vierde artikel (dec. 2026, tekst van Stijn zelf, letterlijk overgenomen): "Sheshi i Zi en Sheshi i Bardhë: de eigen druiven van Albanië staan onder druk" (`albanese-druiven-onder-druk`, bron EkoSkaner); noemt bewust Kantina Shehi en Vila Shehi (keuze Stijn, uitzondering op 'alleen Tufa en Vena'). Vijfde artikel (dec. 2026, tekst van Stijn, alleen opbouw aangepast): "Vergeten Albanese wijn uit Berat: het verhaal van Çobo Winery" (`vergeten-albanese-wijn-cobo-winery`, categorie Wijnhuizen, bron Italia a Tavola), hoofdfoto `cobo-amfoor-kelder.jpg` (uit de fotobank, toestemming bevestigd door Stijn). Zesde artikel (dec. 2026, tekst van Stijn, alleen opbouw aangepast; openingszin op zijn verzoek: "als wijngebied erg onbekend"): "Wijnreis Kroatië: inheemse druiven proeven rondom Split" (`wijnreis-kroatie-inheemse-druiven-split`, categorie Druiven, route Split), hoofdfoto `split-dalmatische-kust.jpg` (Pixabay, rechtenvrij; bijgesneden 4:5). Zevende artikel (dec. 2026, tekst van Stijn, alleen opbouw aangepast, placeholders weggelaten): "De antieke Romeinse wijnwortels van Dalmatië" (`romeinse-amforen-dalmatie`; titel en url bewust zonder "Wijnreis Kroatië", keuze Stijn; categorie Wijnreizen, route Split), hoofdfoto `amforen-voorbeeld.jpg` (eigen foto van Stijn, bijschrift "Voorbeeld van amforen.", bijgesneden 4:5 zonder de persoon links); bron zonder link (alleen Google News-link aangeleverd). Ongepubliceerde artikelen kunnen met `concept: true` al in de repo staan zonder te verschijnen.
- Herbruikbaar component `src/components/Register.astro` (genummerde lijst met naam, labels, stip, tekst en handgeschreven tip; papierdiep vlak, twee kolommen vanaf tablet). Stijn vindt dit een goed component om vaker te gebruiken (druiven, wijnhuizen, gerechten…). In artikelen via frontmatter `registers: [{ na, kop, eenheid, items }]`; elders direct als component.
- Verantwoord alcoholgebruik: vaste boodschap in `src/components/VeiligOnderweg.astro` ("Wie proeft, rijdt niet.": nooit rijden na alcohol, Verborgen Wijnroutes raadt dat nadrukkelijk af; met de auto vooraf vervoer regelen; niemand nuchter → taxi, lokaal OV of vooraf geregeld vervoer). Staat op elke routepagina bij "De route in vogelvlucht" en als tip in het artikel over wijnreizen. Nooit teksten schrijven die rijden na proeven normaal laten lijken.
- Juridische teksten (voorwaarden, privacy) altijd letterlijk overnemen uit Stijns pdf, zonder eigen toevoegingen; alleen opmaak.
- `/algemene-voorwaarden` live (versie 1.0, 15 oktober 2026; tekst van Stijn, letterlijk overgenomen uit zijn pdf). Bestand `content/juridisch/algemene-voorwaarden.md`, template `src/pages/[juridisch].astro` (elke `##` wordt een genummerd artikel met anker `#artikel-n`, inhoudsopgave sticky op desktop). Footer: "Algemene voorwaarden" en "Privacy". KvK-nummer 42231205 staat in `site.kvk` (`src/config/site.ts`, nov. 2026) en verschijnt in de algemene voorwaarden, de privacyverklaring, de footer ("© jaar Verborgen Wijnroutes · KvK 42231205") en de structured data (`identifier` van de organisatie). `/privacy` live (tekst van Stijn letterlijk uit zijn pdf, niets toevoegen of herschrijven; `content/juridisch/privacy.md`, `nummering: geen` → hoofdstukken zonder "Artikel n", ankers op titel; tabellen en opsommingen gestyled; "Laatst bijgewerkt: …" alleen onderaan, niet bij de kop). KvK in de privacytekst via `{{kvknummer}}` (leeg → "volgt na inschrijving").
- `/herroepingsformulier` live (`src/pages/herroepingsformulier.astro`; tekst van Stijn letterlijk uit zijn eerste opzet, modelformulier als vel papier met invulvelden: ik/wij en dienst per tik, naam, telefoonnummer en datum (vandaag); geen adres en geen besteldatum, op verzoek van Stijn; "Mail je herroeping" opent een mail met de ingevulde tekst, "Kopieer tekst" als terugval; zonder JavaScript blijft de modeltekst met * staan. Geen eigen opslag: alles gaat via de mail van de klant). Adres in de "Aan:"-regel komt uit `site.adres` (`src/config/site.ts`); zolang leeg weggelaten. In de footer als "Herroeping".
- Metagegevens (check oktober 2026): titels ≤ ~60 tekens waar mogelijk (homepage-titel dec. 2026 ingekort tot "Wijnreis naar onbekende wijngebieden | Verborgen Wijnroutes"), omschrijvingen ≤ ~155. Routes zonder foto krijgen een eigen deelafbeelding (1200×630, getekende kaart + naam) via frontmatter `deelbeeld` (`src/assets/deelbeelden/`); /wijnroutes ook. Sitemap krijgt `lastmod` voor artikelen (`bijgewerkt` of `datum`) en juridische pagina's (`datum`), zie `astro.config.mjs`.
- Psychologie in marketing (n.a.v. Neuroo-lunchsessie, nov. 2026): aanvraagblok heeft zekerheid bij de knop ("Meestal hoor je binnen 2 werkdagen van mij. Dan plannen we een kort gesprek."; 2 werkdagen is Stijns streven, 5 werkdagen voor het reisconcept staat in de voorwaarden) en een lichte tweede stap ("Eerst even sparren? App me" → WhatsApp). Artikelen hebben "In het kort" bovenaan (frontmatter `kort`, 2–3 zinnen, het antwoord eerst). SEO-titels van artikelen met een getal; alleen "Wijn in Tirana: 3 tips (2026)" heeft een jaartal (druiven-artikel bewust zonder, keuze Stijn): **jaartal elk jaar bijwerken**. Geen nep-schaarste of verzonnen reviews.
- Tirana-content: Stijn wil niet alles weggeven. Alleen Tufa Winery en wijnbar Vena bij naam; overige plekken vaag omschrijven ("namen en adressen in je reisconcept"). Geen vaste route: Tirana + ± 1 uur rijden. Niet pushen op september; het hele jaar kan (zomer 35–40 °C).
- Instagram-beelden: Vercel-functie `api/post-beeld.ts` → `/api/post-beeld` (dec. 2026). Maakt een PNG van 1080×1350 in de Reisblad-stijl (label met lijn, kop in Newsreader met cursief accent in rood, optionele tekstregel, foto als gekantelde afdruk met "Fig. 1 …"). Parameters: `titel`, `foto`, `bijschrift` (verplicht), `label`, `accent`, `tekst` (optioneel). Foto alleen via https van verborgenwijnroutes.nl; `/reis/`, `/data/`, `/images/` en `/api/` geweigerd. Gebruikt `@vercel/og` **0.11.x** (1.0.x werkt niet buiten Next.js: de Node-build verwacht een bundler), `sharp` (WebP/AVIF van de site → JPEG, Satori leest die niet) en `@fontsource/newsreader` (statische woff; de site zelf gebruikt de variabele woff2, die Satori niet leest). Lettertypes via `includeFiles` in `vercel.json`. Staat los van de Astro-build. Noindex: `X-Robots-Tag: noindex` in de functie zelf én voor alles onder `/api/` via `headers` in `vercel.json`; niet in de sitemap, niet blokkeren in robots.txt.

- Fotobank voor Instagram (dec. 2026): `public/fotobank/*.jpg` (max. 1350 px, zonder EXIF/GPS). Alleen bedoeld als bron voor de n8n-socialflow (tabel *Verborgen Wijnroutes | Fotobank*) en `/api/post-beeld`; nergens op de site gelinkt, niet in de sitemap. Noindex via `X-Robots-Tag: noindex, noimageindex` voor `/fotobank/(.*)` in `vercel.json`; niet blokkeren in robots.txt. Champagnekast en mortadella mogen hier wel in (keuze Stijn); op de site zelf blijven ze ongebruikt.

- Meta-domeinverificatie (dec. 2026): `<meta name="facebook-domain-verification" …>` in de `<head>` van `BaseLayout.astro`, voor het bedrijfsportfolio van Verborgen Wijnroutes (advertenties). Laten staan; zonder deze tag kan Meta de verificatie intrekken.

## Nog open


- Juridisch: Stijn verkoopt een reisconcept (€ 250, advies); optioneel zet hij voor € 100 boekingsfee alles klaar en maakt hij afspraken namens de klant (staat subtiel vermeld bij het voorbeeld-reisconcept), maar de klant betaalt de aanbieders altijd zelf. Waarschijnlijk geen pakketreisorganisator, maar de boekservice is het grijze gebied: kort laten checken (SGR/ANVR/jurist). Tot die tijd op de site nooit 'boek bij ons', 'pakket' of totaalprijzen; wel 'reisconcept' en 'aanvragen'.
- Welke bestaande teksten hergebruikt worden.
- **Reviews/ervaringen van klanten:** nog geen. Zodra Stijn er heeft (met toestemming, naam en liefst foto): één korte quote naast de aanvraagknop, later eventueel review-markup.
- Prefill bestemmingsvraag: veld `entry.1648549759`, Tirana = `Tirana, Albanië (live)`, Kreta = `Kreta, Griekenland (komt eraan)`, Split = `Split, Kroatië (komt eraan)` (in `src/config/site.ts`, helper `aanvraagLink(route)`). Wijzigt Stijn een antwoordoptie in het formulier, dan hier ook aanpassen.

## Beeldmateriaal (inventaris)

- Eigen foto's (staand, telefoon, documentair): proeflokaal met cortenstalen bank (hero-kandidaat home/Tirana), wijntanks, flessenkast, pasta met rode wijn, Albanese tafel met ARBËRI-kurk, wijnbar Vena (interieur + straatkant), hapjes, en Stijn op straat in Tirana onder de linten (hero Mijn verhaal; origineel in hoge resolutie nodig).
- Wegwijzer bij wijnbar Vena (Bordeaux 2118 km, Kallmet 75 km, Vena 0 km): `wegwijzer-vena.jpg` (bijgesneden 4:5, Bourgogne t/m Vena). Hoofdfoto van het artikel "Een wijnreis buiten de bekende plekken" én openingsfoto van /wijnroutes (bewust op beide plekken, keuze Stijn); ook kandidaat voor de eerste advertentie.
- Niet gebruiken: champagnekast (Franse luxe, merklogo's), mortadella (supermarktlogo's).
- Ontbreekt: landschap/wijngaarden, liggende foto's, video. Kreta en Split: geen beeld → illustratie en tekst. Opvullen via partnerfoto's (met toestemming) en AI-illustratie in één consistente stijl.
- Toestemming nodig voor herkenbare personen.
- Homepage-opening (okt. 2026, keuze Stijn): geen carrousel meer maar "losse afdrukken op tafel": drie foto's met witte rand, licht scheef (CSS `rotate`, niet `transform`, i.v.m. de reveal-animatie): Vena links (Fig. 1), proeflokaal rechts erachter (Fig. 2), de Albanese tafel in het midden er bovenop (Fig. 3), zoals in Stijns gekozen proef; héél korte bijschriften op de witte rand ("Wijnbar Vena, Tirana." enz.); tekst links in 6 kolommen met grote kop; handgeschreven noot "Een paar plekken van onderweg." Bewuste, beperkte uitzondering op "nooit scrapbook": geen plakband, stickers of krabbels, en alleen op de homepage.
- Voorbeeld-reisconcept op de homepage: op verzoek van Stijn drie screenshots uit een echt reisconcept (route Ohrid & Albanië, Çobo Winery, prijsindicatie), zonder klantnaam. Bewust gekozen: de prijsindicaties van partners zijn daarmee publiek zichtbaar.
- Mobile-first: Stijn wil alles primair voor mobiele bezoekers ingericht hebben.
