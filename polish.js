// Presentation only: layout measurements, accessibility and gentle feedback.
(()=>{
 const prefersReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const ease='cubic-bezier(.2,.7,.2,1)';
 function animate(el,frames,duration=220){if(!el||prefersReduced.matches||!el.animate)return;el.getAnimations().forEach(a=>a.cancel());el.animate(frames,{duration,easing:ease})}
 const header=document.querySelector('.topbar');
 if(header&&window.ResizeObserver){new ResizeObserver(()=>document.documentElement.style.setProperty('--ui-header-height',Math.ceil(header.getBoundingClientRect().height)+'px')).observe(header)}
 const play=document.getElementById('modePlayBtn'),legacy=document.getElementById('modeLegacyBtn');
 function reflectMode(){
  document.body.classList.toggle('is-legacy',!!legacy?.classList.contains('active'));
  for(const btn of document.querySelectorAll('.tool-tabs>button')){if(btn.classList.contains('active'))btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')}
 }
 reflectMode();
 if(play&&legacy)new MutationObserver(reflectMode).observe(document.querySelector('.tool-tabs'),{subtree:true,attributes:true,attributeFilter:['class']});
 for(const id of ['price','pointNumber']){
  const el=document.getElementById(id);if(!el)continue;let previous=el.textContent;
  new MutationObserver(()=>{const next=el.textContent;if(next!==previous){previous=next;animate(el,[{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}])}}).observe(el,{subtree:true,characterData:true,childList:true});
 }
 const content=document.getElementById('content');
 if(content){
  let selectedIds=new Set([...content.querySelectorAll('.card.selected')].map(el=>el.dataset.id));
  new MutationObserver(()=>{
   const cards=[...content.querySelectorAll('.card')];
   for(const card of cards){const selected=card.classList.contains('selected');card.querySelector('.select-btn')?.setAttribute('aria-pressed',String(selected));if(selected&&!selectedIds.has(card.dataset.id))animate(card.querySelector('.check'),[{opacity:0,transform:'scale(.75)'},{opacity:1,transform:'scale(1)'}],220)}
   selectedIds=new Set(cards.filter(c=>c.classList.contains('selected')).map(c=>c.dataset.id));
  }).observe(content,{childList:true});
  content.querySelectorAll('.card').forEach(c=>c.querySelector('.select-btn')?.setAttribute('aria-pressed',String(c.classList.contains('selected'))));
 }
 document.addEventListener('toggle',event=>{
  if(event.target.tagName!=='DETAILS'||!event.target.open)return;
  for(const child of event.target.children)if(child.tagName!=='SUMMARY')animate(child,[{opacity:0,transform:'translateY(-3px)'},{opacity:1,transform:'translateY(0)'}],180);
 },true);
})();
