# Fælles rettigheder og priser

Åbn `index.html`, eller upload ZIP-filens indhold til Netlify som normalt.

Alle rettigheder, holdprofiler, pointpriser, udbyderpriser, streamingdata og faste pakkekort samles i `data/yousee_rettigheder_og_priser.json`.

Når vi skal opdatere igen, send den nyeste ZIP eller registerfil og bed om at gennemgå kontrolkøen. Nye officielle kilder kan tilføjes løbende; gamle kilder bevares med status og eventuel erstatning.

Efter en ændring i JSON-filen: kør `node build-data.mjs` fra mappen. Det opdaterer browserens datafil, de faste pakkekort, kanaltabellen, kontrolkøen og rapporten. Upload derefter hele mappen. JSON alene ændrer ikke en allerede offentliggjort side. Der kræves ingen server eller internetforbindelse for selve beregningen.

## Næste rettighedstjek

- `data/naeste-kontrol.json` opdeler aftaler, kampdækning og holdenes sæsoner.
- En dokumenteret aftale med en fremtidig kontrolfrist springes over. Den oprindelige bekræftelsesdato bevares.
- Ny modstridende information udløser altid en ny kontrol.
- Kontrolfristen er en planlægningsdato, ikke en præcis kontraktudløbsdato. Et kendt år eller en sæson gemmes uden en opfundet slutdag.
- Pakker, priser, kanalfordeling, kvalifikation og klubbers europæiske deltagelse kan ændre sig under en gyldig aftale og kontrolleres særskilt.
- Brug `REVIEW_DATE=2027-01-01 node build-data.mjs` til at danne køen for en bestemt dato (på Windows: sæt miljøvariablen før kommandoen).

## Gennemgang 21. oktober 2026

144 regler er gennemgået i registret. 83 har dokumentation for rettighedshaver eller udvalgt sportsdækning; 61 kræver yderligere afklaring, herunder samleønsker og eventafhængige opslag. Dette er ikke en bekræftelse af alle varianter, kanaler eller alle kampe. Kun specifikt dokumenterede streamingvalg får fuld dækning.

29 regler har dokumenterede aftaler, som næste aftalekontrol kan springe over. Se hele oversigten med kilder i `RETTIGHEDSTJEK.md`.

Vigtige rettelser: Copa del Rey omfatter ikke automatisk de tidlige runder; DFB-Pokal er nævnt af Disney i Danmark; HBO Max' NBA-dækning er 100 grundspilskampe plus slutspillet; 2. og 3. division ligger på JFM DirekteSport uden for YouSee. Et klubvalg er ikke et løfte om supercups, kvalifikation eller træningskampe.

Priserne er bevaret fra den seneste version. Disney+ direktepriser er fortsat 79/119/169 kr. De er ikke genverificeret i denne rettighedsgennemgang. Historiske pris- og pakkeindholdsdatoer er derfor bevaret; rettighedsgennemgangen har sin egen fælles dato.

## Direkte adgang fra siden

Linket **Se status og kilder** nederst på siden åbner hele registret med søgning, statusfiltre, kanalvalg, varianter, kilder og kontrolfrister. Listen henter samme data som beregneren. Den findes også som `rettigheder/index.html`.

Den udvidede gennemgang tilføjer bl.a. Metal Ligaen/Speedwayligaen på DirekteSport, Ligue 2 på Viaplay, LIV Golf på V Sport Golf, collegebasket/March Madness på Disney+ og dokumentation for eventafhængig dækning. Historiske 2026-events er ikke løfter om 2027.
