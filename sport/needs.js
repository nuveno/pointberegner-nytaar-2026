// V52: inspect every requested need against the existing catalogue.
const NEED_FILLER=new Set('jeg vi kunden kunde vil gerne helst kunne kan skal have se ser følge følger med og samt også plus i på fra til af for den det de en et som er der vores min mit mine sin sit alle alt samtlige kampe kamp turneringer turnering sport sportsgrene uden reklamer noget lidt enkelte udvalgte kun både hver meget tak ønsker ønske han hun de mest primært primart normalt normalt bare typisk egentlig siger sagde plejer til daglig onske onsker folge folger pa bade vores noget lidt meget isaer især gerne gerne film serier streaming fodboldklub holdet klubben fodboldhold'.split(' ').map(norm));
function inspectNeeds(text){
 const unknown=[],matched=[];
 for(const raw of positiveClauses(text)){
  const clause=norm(raw),words=clause.split(' ').filter(Boolean),covered=new Set();
  const mark=m=>{if(m)for(let i=m.start;i<=m.end;i++)covered.add(i)};
  // Match all occurrences, including repeated league or service names.
  const aliases=[...RULES.flatMap(r=>[r.label,...r.aliases,...(SPORT_WORDS[r.key]||'').split('|')]),...TEAM_PROFILES.flatMap(t=>[t.name,...t.aliases]),...ITEMS.filter(i=>i.cat==='Streamingtjenester').map(i=>i.name)];
  for(const alias of aliases){if(!alias)continue;for(let start=0;start<words.length;){const m=aliasMatchInfo(words.slice(start).join(' '),alias);if(!m)break;mark({...m,start:m.start+start,end:m.end+start});start+=m.end+1;}}
  let pending=[];
  const flush=()=>{if(pending.length){unknown.push(pending.join(' '));pending=[]}};
  words.forEach((w,i)=>{if(covered.has(i)||NEED_FILLER.has(w)){flush()}else pending.push(w)});flush();
  if(covered.size)matched.push(raw.trim());
 }
 return {unknown:[...new Set(unknown)],matched};
}
function needsUnknownHtml(unknown){return unknown.length?`<div class="needs-unknown" role="status"><strong>Disse ord er ikke afklaret</strong><p>${unknown.map(x=>`<span>${esc(x)}</span>`).join(' ')} er ikke medregnet som dækkede ønsker. Ret teksten eller vælg den konkrete turnering i kataloget.</p><button type="button" onclick="openNeedCatalogue()">Find sport i kataloget</button></div>`:''}
function openNeedCatalogue(){const d=document.getElementById('supportedBody').closest('details');if(d)d.open=true;document.getElementById('needCatalogueSearch').focus();document.getElementById('supportedBody').scrollIntoView({behavior:'auto',block:'center'})}
const basePreviewNeeds=previewNeeds;
previewNeeds=function(){basePreviewNeeds();const target=document.getElementById('needPreview');target.insertAdjacentHTML('beforeend',needsUnknownHtml(inspectNeeds(document.getElementById('sportNeedInput').value).unknown))};
function coverageRows(sol){
 return Object.entries(sol.choices).map(([key,choice])=>{
  const r=RULES.find(x=>x.key===key);let state='review',label='Skal undersøges';
  if(choice?.coverage==='full'&&!sol.unresolved.includes(key)&&!sol.fullGaps.includes(key)){state='full';label='Fuldt dækket i kataloget'}
  else if(['broad','selected'].includes(choice?.coverage)){state='partial';label='Delvist dækket'}
  else if(choice?.coverage==='external'||(!choice&&r?.alternatives.some(a=>a.coverage==='external'))){state='external';label='Kræver anden udbyder / adgang'}
  if(r?.verification.status==='uncertain'){state='review';label='Rettighed skal tjekkes'}else if(choice&&choice.verification_status!=='confirmed'){state='review';label='Omfang skal tjekkes'}
  return {key,state,label,name:r?.label||key,detail:choice?.label||'Ingen sikker YouSee-løsning fundet',note:r?.caution||'',source:choice?sourceMeta(choice.source,key,r?.expiry):''};
 });
}
const baseNeedsAnalyze=analyze;
analyze=function(){
 baseNeedsAnalyze();const sol=lastSolutions.play;if(!sol)return;
 const box=document.getElementById('sportResults'),unknown=inspectNeeds(document.getElementById('sportNeedInput').value).unknown,rows=coverageRows(sol);
 box.insertAdjacentHTML('afterbegin',`<section class="needs-audit" aria-label="Dækning pr. sportsønske"><h2>Hvad dækker Play-forslaget?</h2><p>${rows.filter(r=>r.state==='full').length} af ${rows.length} fundne sportsønsker har fuld dækning i kataloget. ${unknown.length?'Der er også uafklaret tekst.':''}</p>${needsUnknownHtml(unknown)}<div class="needs-rows">${rows.map(r=>`<article class="needs-row"><div><strong>${esc(r.name)}</strong><p>${esc(r.detail)}</p>${r.note?`<p>${esc(r.note)}</p>`:''}${r.source}</div><span class="needs-status ${r.state}">${r.label}</span></article>`).join('')}</div><small>Gælder Play-forslaget nedenfor og de registrerede rettigheder. Enkeltkampe og ændrede rettigheder kan kræve opslag.</small></section>`);
 if(unknown.length){const title=box.querySelector('.answer-card h2'),eyebrow=box.querySelector('.answer-eyebrow'),reason=box.querySelector('.answer-top p');if(title)title.textContent='Forslag til de genkendte ønsker';if(eyebrow)eyebrow.textContent='BEHOV SKAL AFKLARES';if(reason)reason.textContent='Forslaget omfatter kun de genkendte ønsker. Afklar den markerede tekst, før du lover kunden samlet dækning.';}
};
const baseNeedsApply=applySolution;
applySolution=function(mode){const unknown=inspectNeeds(document.getElementById('sportNeedInput').value).unknown;if(unknown.length&&!confirm('Disse ønsker er ikke afklaret: '+unknown.join(', ')+'. Vil du kun overføre de fundne produkter?'))return;baseNeedsApply(mode)};
function renderNeedCatalogue(){
 const host=document.getElementById('supportedBody'),query=document.getElementById('needCatalogueSearch').value.trim();
 const rules=RULES.filter(r=>!query||norm(r.label+' '+r.category).includes(norm(query))||bestAliasMatch(query,r.aliases));
 const groups={};rules.forEach(r=>(groups[r.category]??=[]).push(r));
 host.innerHTML=`<p class="needs-catalogue-count">${rules.length} af ${RULES.length} registrerede sportsbehov · klik for at vælge</p>`+Object.entries(groups).map(([g,rs])=>`<div class="support-group"><h4>${esc(g)}</h4><div class="support-chips">${rs.map(r=>`<button type="button" class="support-chip" data-need-key="${esc(r.key)}" aria-pressed="${sportChipSelections.has(r.key)}">${sportChipSelections.has(r.key)?'✓ ':''}${esc(r.label)}</button>`).join('')}</div>`).join('')+(rules.length?'':'<p>Ingen match. Prøv sportsgrenen eller turneringens fulde navn. Ukendte rettigheder bliver ikke gættet.</p>');
 host.querySelectorAll('[data-need-key]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.needKey;sportChipSelections.has(key)?sportChipSelections.delete(key):sportChipSelections.add(key);omittedNeeds.delete(key);renderQuick();previewNeeds();invalidateResult();renderNeedCatalogue()}));
}
const catalogue=document.getElementById('supportedBody');
catalogue.insertAdjacentHTML('beforebegin','<label class="needs-catalogue-search">Find sportsgren eller turnering<input id="needCatalogueSearch" type="search" placeholder="Fx håndbold, NFL eller Champions League" autocomplete="off"></label>');
document.getElementById('needCatalogueSearch').addEventListener('input',renderNeedCatalogue);
const baseNeedsQuick=renderQuick;renderQuick=function(){baseNeedsQuick();renderNeedCatalogue()};
document.getElementById('sportAnalyzeBtn').onclick=()=>analyze();
renderNeedCatalogue();previewNeeds();
