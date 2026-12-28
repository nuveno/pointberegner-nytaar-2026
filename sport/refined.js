// V28: presentation and customer intent. The rights catalogue remains unchanged.
let needScopes={}, omittedNeeds=new Set(), manualScopes={}, requestedStreams=[];
const originalDetect=detectSports, originalEligible=eligibleAlternatives, originalAnalyze=analyze, originalReset=resetSport, originalSolve=solveMode;
const money=n=>n.toLocaleString('da-DK')+' kr.';
function normalSentence(t){return t.replace(/super\s+liga/gi,'superliga').replace(/cykel\s*sport(?:en)?|cykel\s*l[øo]b(?:ene)?/gi,'cykling').replace(/tysk fodbold/gi,'bundesliga').replace(/engelske kampe|engelsk fodbold/gi,'premier league')}
function positiveClauses(t){return normalSentence(t).replace(/uden reklamer/gi,'').split(/[,;.!?\n]|\b(?:og|men|samt)\b/i).filter(c=>! /\b(?:ikke|ingen|uden|fravælger)\b/i.test(c))}
detectSports=function(text){
 const clauses=positiveClauses(text), all=originalDetect(clauses.join(', '));needScopes={};
 for(const r of all){const clause=clauses.find(c=>bestAliasMatch(c,r.aliases))||'';needScopes[r.key]=manualScopes[r.key]||(/\b(alle|alt|samtlige)\b/i.test(clause)?'full':/\b(enkelte|udvalgte|lidt|nogle)\b/i.test(clause)?'selected':'auto')}
 requestedStreams=ITEMS.filter(i=>i.cat==='Streamingtjenester'&&clauses.some(c=>aliasMatch(c,i.name))).map(i=>i.id);
 return all.filter(r=>!omittedNeeds.has(r.key));
};
eligibleAlternatives=function(rule,mode,fullOnly){const scope=needScopes[rule.key];if(scope==='selected')return originalEligible(rule,mode,false).filter(a=>coverageRank(a.coverage)>=2);return originalEligible(rule,mode,scope==='full'||fullOnly)};
solveMode=function(rules,mode,noAds,fullOnly){
 const sol=originalSolve(rules,mode,noAds,fullOnly);
 // Explicit entertainment requests are part of the package, using the existing variant catalogue.
 const extra=requestedStreams.filter(id=>!sol.products.some(p=>p.id===id)&&!sol.before[id]).map(id=>{const src=getSource(id,mode);return src?{id,variant:src.options?.[0]?.[0]||''}:null}).filter(Boolean);
 if(extra.length){sol.products=normalizeProducts([...sol.products,...extra],mode,noAds);const sim=simulateWithExisting(sol.products,mode,noAds);Object.assign(sol,{cost:sim.incremental,packageCost:sim.afterCost,baselineCost:sim.baseCost,changedIds:sim.changedIds,before:sim.base,after:sim.after})}
 sol.fullGaps=[...new Set([...sol.fullGaps,...rules.filter(r=>needScopes[r.key]==='full'&&sol.choices[r.key]?.coverage!=='full').map(r=>r.key)])];
 return sol;
};
function saveCase(){localStorage.setItem('ysSportCase',JSON.stringify({text:document.getElementById('sportNeedInput').value,chips:[...sportChipSelections],scopes:manualScopes,omitted:[...omittedNeeds],full:document.getElementById('sportFull').checked,noAds:document.getElementById('sportNoAds').checked,stream:document.getElementById('wantStreaming').checked,price:document.getElementById('flowFullPrice').value,teams:teamScopeSelections}))}
function previewNeeds(){const rules=detectSports(document.getElementById('sportNeedInput').value);document.getElementById('needPreview').innerHTML=rules.length?'<div class="understood-label">Jeg har forstået</div><div class="need-list">'+rules.map(r=>`<div class="need-pill"><span>${esc(r.label)}</span><select aria-label="Dækning for ${esc(r.label)}" onchange="manualScopes['${r.key}']=this.value;previewNeeds();invalidateResult()"><option value="auto" ${needScopes[r.key]==='auto'?'selected':''}>Almindelig dækning</option><option value="selected" ${needScopes[r.key]==='selected'?'selected':''}>Udvalgte kampe</option><option value="full" ${needScopes[r.key]==='full'?'selected':''}>Alle kampe</option></select><button aria-label="Fjern ${esc(r.label)}" onclick="omittedNeeds.add('${r.key}');sportChipSelections.delete('${r.key}');renderQuick();previewNeeds();invalidateResult()">×</button></div>`).join('')+'</div>':'';saveCase()}
function invalidateResult(){lastSolutions={play:null,legacy:null};document.getElementById('sportResults').className='sport-results';document.getElementById('sportEmptyResult').style.display='flex';saveCase()}
function setComparisonPrice(value){document.getElementById('flowFullPrice').value=value;saveCase();analyze()}
analyze=function(){
 previewNeeds();lastSolutions={play:null,legacy:null};originalAnalyze();saveCase();
 const play=lastSolutions.play,legacy=lastSolutions.legacy,box=document.getElementById('sportResults');if(!play||!box.classList.contains('show'))return;
 const rules=detectSports(document.getElementById('sportNeedInput').value);
 // Include resolved team competitions from the existing engine.
 for(const key of Object.keys(play.choices)){if(!rules.some(r=>r.key===key)){const r=RULES.find(r=>r.key===key);if(r)rules.push(r)}}
 const full=document.getElementById('sportFull').checked||Object.values(teamScopeSelections).includes('all'),noAds=document.getElementById('sportNoAds').checked;
 const check=evaluateFullPackage(rules,play,full), price=getFlowFullPrice(),monthly=playPrice(play.packageCost);
 const stream=document.getElementById('wantStreaming').checked||requestedStreams.some(id=>!fullPackageCoversProduct({id}));
 const rightsPending=rules.filter(r=>r.verification.status!=='rightsholder_confirmed');
 const winner=!rightsPending.length&&!stream&&fullPackageIsBest(rules,play,full),pending=!stream&&check.coversAll&&!price;
 const title=rightsPending.length?'Forslag – kræver rettighedstjek':play.unresolved.length?'Behovet er kun delvist dækket':winner?'Fuldpakken er billigst':pending?'Sammenlign med Fuldpakken':stream?'Saml sport og streaming i YouSee Play':'Din YouSee Play-løsning';
 const reason=winner?`Dækker det valgte sportsbehov. Kunden sparer ${money(monthly-price)} om måneden i forhold til Play.`:pending?'Fuldpakken kan dække behovet. Indtast kundens pris for at finde den billigste løsning.':stream?'Streamingønskerne indgår i Play-løsningen. Eksisterende valg bevares.':!check.coversAll?'Play samler de fundne behov. Se nedenfor, hvad Fuldpakken ikke kan erstatte.':`YouSee Play er ${price===monthly?'samme pris som':'billigere end'} Fuldpakken med den indtastede pris.`;
 const warning=rightsPending.length?'Bekræft før du lover dækning: '+rightsPending.map(r=>r.label).join(', ')+'.':play.unresolved.length?`Kan ikke dækkes sikkert: ${play.unresolved.map(k=>RULES.find(r=>r.key===k)?.label||k).join(', ')}.`:play.fullGaps.length?`Alle kampe kan ikke garanteres for: ${play.fullGaps.map(k=>RULES.find(r=>r.key===k)?.label||k).join(', ')}.`:play.coverage!=='full'?'Løsningen omfatter udvalgt eller bred dækning — ikke nødvendigvis alle kampe.':'';
 const clubCaution=Object.values(teamScopeSelections).includes('all')?'Klubvalg dækker de registrerede turneringer. Supercups, kvalifikation og træningskampe skal tjekkes særskilt.':'';
 const oldDetails=[...box.querySelectorAll('.result-detail')].filter(d=>!d.textContent.includes('Flow TV-kontrol')).map(d=>d.outerHTML).join('');
 const flowMissing=[...check.missingRules,...check.missingExisting];
 box.innerHTML=`<section class="answer-card"><div class="answer-top"><div><div class="answer-eyebrow">${rightsPending.length?'RETTIGHEDSTJEK MANGLER':winner?'ANBEFALET · FULDPAKKEN':pending?'PRIS MANGLER':'YOUSEE PLAY · FORSLAG'}</div><h2>${title}</h2><p>${reason}</p></div><div class="answer-price">${money(winner?price:monthly)}<small>${play.unresolved.length?'Play-del / md. · behov ikke fuldt dækket':pending?'Play-pris / md.':'pr. måned'}</small></div></div>${warning?`<div class="answer-warning">${esc(warning)}</div>`:''}${clubCaution?`<div class="answer-warning">${esc(clubCaution)}</div>`:''}
 ${stream&&document.getElementById('wantStreaming').checked&&!requestedStreams.length?'<p>Vælg de ønskede streamingtjenester i beregneren, eller skriv navnene i søgningen. Ikke-valgte tjenester er endnu ikke med i prisen.</p>':''}
 ${winner?'<div class="flow-action">Vælg Fuldpakken i kundesystemet.</div>':`<div class="solution-grid">${unifiedSolutionHtml(play,'play',noAds)}</div><button class="main-cta" onclick="applySolution('play')">${play.changedIds.length?'Tilføj til YouSee Play':'Åbn YouSee Play'} →</button><span class="point-foot">${play.packageCost} point i alt · ${play.cost} ekstra point${sportEquipmentMonthly()?` · inkl. ${money(sportEquipmentMonthly())}/md. ekstra udstyr`:""}</span>`}
 </section><section class="comparison"><div><strong>Fuldpakken</strong><p>${stream?'Kunden ønsker også streaming. Play er valgt som samlet løsning.':check.coversAll?'Dækker det valgte behov. Sammenlign kundens faktiske pris.':'Kan ikke erstatte hele behovet: '+esc(flowMissing.join(', '))+'.'}</p></div><label>Pris pr. måned<input type="number" min="1" step="1" inputmode="numeric" value="${price||''}" placeholder="Indtast pris" onchange="setComparisonPrice(this.value)"></label></section>
 ${winner?`<details class="result-detail"><summary>Se YouSee Play-alternativ · ${money(monthly)}/md.</summary><div class="result-detail-body"><div class="solution-grid">${unifiedSolutionHtml(play,'play',noAds)}</div><button class="main-cta" onclick="applySolution('play')">Tilføj Play-alternativ</button></div></details>`:''}
 <div class="supporting-details">${oldDetails}<details class="result-detail"><summary>Brug løsningen i Bland Selv – LEGACY</summary><div class="result-detail-body"><p>${legacy.packageCost} point i alt. ${legacy.unresolved.length?'Ikke alle behov kan dækkes i LEGACY.':''}</p><button class="main-cta" onclick="applySolution('legacy')">Tilføj til LEGACY</button></div></details></div>`;
};
resetSport=function(){originalReset();manualScopes={};needScopes={};omittedNeeds.clear();requestedStreams=[];document.getElementById('wantStreaming').checked=false;localStorage.removeItem('ysSportCase');previewNeeds()};
function newCustomer(){if(!confirm('Start en ny kunde? Valg i Play, LEGACY, ekstra udstyr og Sport hjælp ryddes.'))return;['ysCalcSelected','ysLegacySelected','ysSportCase','ysCalcExtras'].forEach(k=>localStorage.removeItem(k));resetSport();renderCurrentPackage()}
try{const c=JSON.parse(localStorage.getItem('ysSportCase')||'null');if(c){document.getElementById('sportNeedInput').value=c.text||'';sportChipSelections=new Set(c.chips||[]);manualScopes=c.scopes||{};omittedNeeds=new Set(c.omitted||[]);teamScopeSelections=c.teams||{};document.getElementById('sportFull').checked=!!c.full;document.getElementById('sportNoAds').checked=!!c.noAds;document.getElementById('wantStreaming').checked=!!c.stream;document.getElementById('flowFullPrice').value=c.price||'';renderQuick()}}catch{}
document.getElementById('sportAnalyzeBtn').onclick=analyze;document.getElementById('sportResetBtn').onclick=resetSport;
document.getElementById('sportNeedInput').addEventListener('input',()=>{omittedNeeds.clear();manualScopes={};sportChipSelections.clear();renderQuick();previewNeeds();invalidateResult()});
for(const id of ['sportFull','sportNoAds','wantStreaming'])document.getElementById(id).addEventListener('change',()=>{previewNeeds();invalidateResult()});
for(const id of ['sportQuickChips','sportQuickMore'])document.getElementById(id).addEventListener('click',()=>{previewNeeds();invalidateResult()});
window.addEventListener('storage',e=>{if(['ysCalcSelected','ysLegacySelected','ysCalcExtras'].includes(e.key)){renderCurrentPackage();invalidateResult()}});
previewNeeds();
