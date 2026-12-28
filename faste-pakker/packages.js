function goCalc(mode){localStorage.setItem('ysCalcMode',mode);location.href='../index.html'}
(()=>{
 let selected='all';const search=document.getElementById('channelSearch'),rows=[...document.querySelectorAll('tbody tr')],buttons=[...document.querySelectorAll('[data-package]')];
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9æøå]+/g,'');
 function render(){let count=0;const query=normalize(search.value);for(const row of rows){const show=(selected==='all'||row.dataset[selected]==='1')&&normalize(row.dataset.name).includes(query);row.hidden=!show;if(show)count++}
 document.getElementById('channelCount').textContent=count+' af '+rows.length+' kanalpladser vises';document.getElementById('noChannels').hidden=count>0;
 document.getElementById('filterLabel').textContent=selected==='all'?'Sammenlign kolonnerne':'Viser kanaler i '+({mini:'Minipakken',base:'Grundpakken',mid:'Mellempakken',full:'Fuldpakken'}[selected]);
 document.getElementById('showAll').classList.toggle('selected',selected==='all');buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.package===selected)));
 }
 buttons.forEach(b=>b.addEventListener('click',()=>{selected=selected===b.dataset.package?'all':b.dataset.package;search.value='';render();const target=document.getElementById('channelOverview');target.focus({preventScroll:true});target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}));
 search.addEventListener('input',render);document.getElementById('showAll').addEventListener('click',()=>{selected='all';search.value='';render()});render();
 document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('feedbackModalBackdrop').classList.remove('open')});
})();
