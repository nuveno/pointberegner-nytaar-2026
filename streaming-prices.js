
// V38 – direkte streamingpriser.
// Almindelig månedspris uden længere binding/kampagner.
// Nick+, BBC Nordic+ og National Geographic Now er bevidst udeladt.
const DIRECT_STREAMING_PRICES = window.YS_CATALOG.prices.direct_streaming;

const DIRECT_STREAMING_BY_ID = new Map(DIRECT_STREAMING_PRICES.map(x=>[x.id,x]));

function directEsc(v){
  return String(v??'').replace(/[&<>"']/g,m=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
  }[m]));
}
function directMoney(v){return Number(v||0).toLocaleString('da-DK')+' kr.'}

function directSelectedEntries(){
  if(typeof selected==='undefined')return [];
  const out=[];
  for(const [id,sel] of Object.entries(selected||{})){
    const def=DIRECT_STREAMING_BY_ID.get(id);
    if(!def)continue;
    const item=typeof itemById==='function'?itemById(id):(typeof items!=='undefined'?items.find(x=>x.id===id):null);
    if(!item)continue;

    let variant=sel?.option||def.equivalent||def.fixedLabel||'Abonnement';
    let price=null;

    if(def.variants && Object.prototype.hasOwnProperty.call(def.variants,variant)){
      price=def.variants[variant];
    }else if(def.fixed!=null){
      price=def.fixed;
      variant=def.equivalent||def.fixedLabel||variant;
    }

    if(price==null)continue;

    const hasAddon=!!sel?.addon && id==='hbomax' && def.addon;
    if(hasAddon)price+=def.addon.price;

    out.push({
      id,
      name:def.name,
      img:item.img||'',
      variant:variant+(hasAddon?' + '+def.addon.name:''),
      directPrice:price,
      points:typeof effectiveItemPoints==='function'?effectiveItemPoints(item,sel):(sel?.points||item.points||0)
    });
  }
  return out;
}

function directComparisonState(){
  const entries=directSelectedEntries();
  const directTotal=entries.reduce((sum,x)=>sum+x.directPrice,0);
  const playTotal=(typeof totalPoints==='function'&&typeof priceForPoints==='function')
    ?(typeof totalMonthlyPrice==='function'?totalMonthlyPrice():priceForPoints(totalPoints())):0;

  const supportedIds=new Set(entries.map(x=>x.id));
  const selectedStreaming=(typeof selected!=='undefined'&&typeof items!=='undefined')
    ?Object.keys(selected||{}).map(id=>items.find(x=>x.id===id)).filter(x=>x?.cat==='Streamingtjenester')
    :[];
  const unsupported=selectedStreaming.filter(x=>!supportedIds.has(x.id));

  const nonStreamingCount=(typeof selected!=='undefined'&&typeof items!=='undefined')
    ?Object.keys(selected||{}).map(id=>items.find(x=>x.id===id)).filter(x=>x&&x.cat!=='Streamingtjenester').length
    :0;

  return {entries,directTotal,playTotal,unsupported,nonStreamingCount};
}

function directComparisonMessage(state){
  const {entries,directTotal,playTotal,nonStreamingCount}=state;
  if(!entries.length)return '';

  const diff=Math.abs(playTotal-directTotal);
  if(playTotal<directTotal){
    return {
      cls:'good',
      html:`<strong>YouSee Play er ${directMoney(diff)} lavere</strong> end de valgte streamingtjenester købt direkte. ${nonStreamingCount?'Play-prisen indeholder samtidig kundens valgte TV-kanaler.':''}`
    };
  }
  if(playTotal===directTotal){
    return {
      cls:'good',
      html:`<strong>Samme pris.</strong> De valgte streamingtjenesters direktepris matcher den samlede YouSee Play-pris.${nonStreamingCount?' Play indeholder samtidig kundens valgte TV-kanaler.':''}`
    };
  }
  return {
    cls:'warn',
    html:`De valgte streamingtjenester er <strong>${directMoney(diff)} billigere direkte isoleret set</strong>. YouSee Play-tallet er hele kundens Play-pakke${nonStreamingCount?' inkl. de valgte TV-kanaler':''} – derfor er det ikke altid en 1:1-sammenligning.`
  };
}

function renderProviderPriceBox(){
  const box=document.getElementById('providerPriceBox');
  const content=document.getElementById('providerPriceContent');
  if(!box||!content)return;

  const isPlay=(typeof activeMode==='undefined'||activeMode==='play');
  box.hidden=!isPlay;
  if(!isPlay)return;

  const state=directComparisonState();
  const msg=directComparisonMessage(state);

  if(!state.entries.length){
    content.innerHTML=`<div class="direct-price-content">
      <div class="direct-price-empty">Vælg Netflix, TV 2 Play, Viaplay, Disney+, HBO Max, Prime Video, SkyShowtime eller Nordisk Film+ – så vises den tilsvarende normalpris automatisk.</div>
    </div>`;
    return;
  }

  const rows=state.entries.map(x=>`<div class="direct-selected-row">
    <div class="direct-selected-name">${directEsc(x.name)}<span>${directEsc(x.variant)} · ${x.points} point i Play</span></div>
    <div class="direct-selected-price">${directMoney(x.directPrice)}/md.</div>
  </div>`).join('');

  const unsupported=state.unsupported.length
    ?`<div class="direct-compare-note">Ikke med i direktepris-sammenligningen: ${state.unsupported.map(x=>directEsc(x.name)).join(', ')}.</div>`
    :'';

  content.innerHTML=`<div class="direct-price-content">
    <div class="direct-selected-list">${rows}</div>
    <div class="direct-total">
      <div class="direct-total-card provider"><small>Direkte hos udbyderne</small><strong>${directMoney(state.directTotal)}</strong></div>
      <div class="direct-total-card"><small>YouSee Play samlet</small><strong>${directMoney(state.playTotal)}</strong></div>
    </div>
    ${msg?`<div class="direct-compare-note ${msg.cls}">${msg.html}</div>`:''}
    ${unsupported}
    ${typeof equipmentMonthly==='function'&&equipmentMonthly()?'<div class="direct-compare-note">Play-prisen inkluderer '+directMoney(equipmentMonthly())+' ekstra udstyr pr. måned.</div>':''}
  </div>`;
}

let directScope='all';
function directChosenIds(){
  return typeof selected==='undefined'?[]:Object.keys(selected||{}).filter(id=>typeof items!=='undefined'&&items.some(x=>x.id===id&&x.cat==='Streamingtjenester'));
}
function renderProviderPriceModal(){
  const grid=document.getElementById('providerPriceGrid'),comp=document.getElementById('providerPriceComparison');
  if(!grid||!comp)return;
  const state=directComparisonState(), ids=directChosenIds();
  const selectedMap=new Map(state.entries.map(x=>[x.id,x]));
  const legacy=typeof activeMode!=='undefined'&&activeMode==='legacy';
  const filtered=directScope==='selected';
  comp.innerHTML=`<div class="direct-scope" role="group" aria-label="Vis streamingpriser">
    <button type="button" data-direct-scope="selected" aria-pressed="${filtered}" ${!ids.length?'disabled':''}>Valgte tjenester (${ids.length})</button>
    <button type="button" data-direct-scope="all" aria-pressed="${!filtered}">Alle tjenester (${DIRECT_STREAMING_PRICES.length})</button>
    </div><p class="direct-scope-help">${filtered?'Viser dine valgte varianter.':'Dine valg er markeret i listen.'}</p>`;
  if(state.entries.length){
    const msg=!legacy&&!state.unsupported.length?directComparisonMessage(state):null;
    comp.innerHTML+=`<div class="direct-modal-comparison">
      <div class="direct-modal-total"><span>${state.unsupported.length?'Kendte priser for dine valg':'Dine valg direkte hos udbyderne'}</span><strong>${directMoney(state.directTotal)}/md.</strong></div>
      ${!legacy?`<div class="direct-modal-total play"><span>Hele YouSee Play-pakken${typeof equipmentMonthly==='function'&&equipmentMonthly()?' inkl. udstyr':''}</span><strong>${directMoney(state.playTotal)}/md.</strong></div>`:''}
      <div class="direct-modal-message">${legacy?'Bland Selv viser kun point. Der beregnes ingen besparelse mod din Bland Selv-pakke.':msg?msg.html:'Totalen er ufuldstændig, fordi nogle valgte tjenester eller varianter mangler en direktepris.'}</div></div>`;
  }
  if(state.unsupported.length)comp.innerHTML+=`<p class="direct-compare-note">Ingen sikker direktepris for: ${state.unsupported.map(x=>directEsc(x.name)).join(', ')}. De er ikke med i totalen.</p>`;
  const defs=DIRECT_STREAMING_PRICES.filter(d=>!filtered||ids.includes(d.id));
  grid.innerHTML=defs.map(def=>{
    const sel=selectedMap.get(def.id), chosen=ids.includes(def.id);
    const item=typeof items!=='undefined'?items.find(x=>x.id===def.id):null;
    const matches=label=>sel&&(sel.variant===label||(def.id==='hbomax'&&sel.variant===label+' + Sport')||def.equivalent===label);
    let variants=def.variants?Object.entries(def.variants):[[def.fixedLabel||'Abonnement',def.fixed]];
    if(filtered&&sel)variants=variants.filter(([label])=>matches(label));
    const rows=variants.map(([label,price])=>`<div class="direct-variant ${matches(label)?'match':''}"><span>${directEsc(label)}${matches(label)?'<span class="direct-match-badge">Dit valg</span>':''}</span><strong>${directMoney(price)}<small>/md.</small></strong></div>`).join('');
    const sport=sel&&sel.variant.endsWith(' + Sport');
    const addon=def.addon&&(!filtered||sport)?`<div class="direct-variant ${sport?'match':''}"><span>+ Sport ${sport?'<span class="direct-match-badge">Dit valg</span>':''}</span><strong>+${directMoney(def.addon.price)}<small>/md.</small></strong></div>`:'';
    return `<article class="direct-service ${chosen?'selected':''}"><div class="direct-service-top"><div class="direct-service-logo">${item?.img?`<img src="${directEsc(item.img)}" alt="">`:''}</div><div class="direct-service-title"><strong>${directEsc(def.name)}</strong><a href="${directEsc(def.url)}" target="_blank" rel="noopener">Se hos udbyderen ↗</a></div></div>${chosen&&!sel?'<p class="direct-service-note">Din valgte variant kan ikke matches sikkert. Her vises de kendte varianter.</p>':''}<div class="direct-variant-list">${rows}${addon}</div>${def.note?`<details class="direct-service-note"><summary>Om priserne hos ${directEsc(def.name)}</summary><p>${directEsc(def.note)}</p></details>`:''}</article>`;
  }).join('')||'<p>Der er ingen direktepriser i listen for dine valgte tjenester. Vælg “Alle tjenester” for at se prislisten.</p>';
  comp.querySelectorAll('[data-direct-scope]').forEach(btn=>btn.addEventListener('click',()=>{directScope=btn.dataset.directScope;renderProviderPriceModal();comp.querySelector(`[data-direct-scope="${directScope}"]`).focus();}));
}

function updateProviderPriceButton(){
  const btn=document.getElementById('providerPriceOpen');
  if(!btn)return;

  const isPlay=(typeof activeMode==='undefined'||activeMode==='play');
  btn.hidden=false;
  btn.disabled=false;

  const count=directChosenIds().length;
  btn.textContent=count
    ? `Se pris direkte hos udbyder (${count})`
    : 'Se pris direkte hos udbyder';
}

(function initDirectStreamingPrices(){
  const backdrop=document.getElementById('providerPriceModalBackdrop');
  const openBtn=document.getElementById('providerPriceOpen');
  const closeBtn=document.getElementById('providerPriceModalClose');

  if(openBtn&&backdrop){
    openBtn.addEventListener('click',()=>{
      directScope=directChosenIds().length?'selected':'all';
      renderProviderPriceModal();
      backdrop.classList.add('open');
      closeBtn?.focus();
    });
  }
  if(closeBtn&&backdrop)closeBtn.addEventListener('click',()=>backdrop.classList.remove('open'));
  if(backdrop)backdrop.addEventListener('click',e=>{if(e.target===backdrop)backdrop.classList.remove('open')});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&backdrop?.classList.contains('open'))backdrop.classList.remove('open')});

  // Opdater boksen hver gang den eksisterende beregner genberegner resuméet.
  if(typeof renderSummary==='function'){
    const originalRenderSummary=renderSummary;
    renderSummary=function(){
      const result=originalRenderSummary.apply(this,arguments);
      renderProviderPriceBox();
      updateProviderPriceButton();
      return result;
    };
  }

  renderProviderPriceBox();
  updateProviderPriceButton();
  window.addEventListener('storage',()=>{renderProviderPriceBox();updateProviderPriceButton();});
})();
