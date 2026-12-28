YouSee Streaming – V58

Åbn streaming/index.html. Ingen installation nødvendig.
Priser og varianter: streaming/data.js
Udseende: streaming/streaming.css
Beregning: streaming/streaming.js

27 varianter fordelt på 6 tjenester fra brugerens 6 YouSee-screenshots,
modtaget 23. september 2026. Viaplay-tillæg på 166 kr. er kopieret som vist.
Alle tjenester vælger som udgangspunkt varianten til +0 kr.
HBO Max Sport-kombinationer tæller som én tjeneste; sporttillæg må ikke lægges til igen.
surcharge er en signeret prisregulering: -20 giver 20 kr. fradrag.

Formel: mobil + 180 + max(0, antal tjenester - 2) * 60 + sum(variantreguleringer).
Ved fravalgt streaming betales kun mobil i beregningen.
Ved færre end to valg er beløbet mærket foreløbigt, fordi pakken ikke er færdigvalgt.

Mobilnormalpriser fra https://yousee.dk/shop/mobilabonnement (23-09-2026):
25 GB 179 kr., 50 GB 219 kr., 100 GB 249 kr., Fri data 299 kr./md.
Adgangskrav: mobil mindst 169 kr./md.; ikke en særskilt ny 169-kroners pakke.
Streaminggrundpris 180 kr./md., ekstra tjeneste 60 kr./md.:
https://yousee.dk/shop/yousee-stream?plan=25-gb-mobil

Priserne er uden kampagner, samlerabat, telefonkøb og eventuelle gebyrer.
Ingen bestilling foretages. Nulstil rydder alle valg.
Øvrige beregnere er bevaret fra V55 med tilføjet navigation.

V58: Automatisk scroll fra mobilvalg til trin 2 og ved tilvalg af streaming til trin 3.
Respekterer reduceret bevægelse. Variantvælger er nu native details/radio-kort med
pris og indhold. Ingen scroll ved variantskift. Prisoverblik via separat knap.

V59: Variantvalg i et separat, højdebegrænset dialogvindue med intern scroll.
Tjenestekort bliver i et stabilt gitter. Escape/luk/Færdig lukker dialogen og
returnerer fokus. Priser opdateres straks. Se din pris-knap er fjernet.
Til toppen ligger i normalt dokumentflow før sidefoden og dækker ikke indhold.

V60: Streaming flyttet til fanen efter YouSee Play på alle sider. Valgt variants
indhold vises direkte under variantknappen. Til toppen matcher de andre siders
sorte/grønne knap og beholder egen plads i layoutet for at undgå overlap.
