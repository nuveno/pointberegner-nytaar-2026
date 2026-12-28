// Shared motion and navigation. No changes to package calculations.
(()=>{
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const behavior=()=>reduced.matches?'instant':'smooth';
 const topButton=document.createElement('button');
 topButton.type='button';topButton.className='back-to-top';
 topButton.setAttribute('aria-label','Tilbage til toppen');
 topButton.innerHTML='<span aria-hidden="true">↑</span> Tilbage til toppen';
 topButton.hidden=true;document.body.appendChild(topButton);
 let frame=false;
 function updateTop(){
  frame=false;const visible=window.scrollY>Math.max(500,window.innerHeight*.7);
  topButton.hidden=!visible;topButton.classList.toggle('visible',visible);
 }
 window.addEventListener('scroll',()=>{if(!frame){frame=true;requestAnimationFrame(updateTop)}},{passive:true});
 window.addEventListener('resize',updateTop);
 topButton.addEventListener('click',()=>{
  const heading=document.querySelector('h1');
  if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
  window.scrollTo({top:0,behavior:behavior()});
 });
 updateTop();
 const action=document.getElementById('sportAnalyzeBtn');
 if(!action)return;
 const results=document.getElementById('sportResults');
 results.setAttribute('tabindex','-1');
 results.setAttribute('role','region');results.setAttribute('aria-label','Din sportsløsning');
 function presentResult(){
  if(!results.classList.contains('show')||!results.innerHTML.trim())return;
  requestAnimationFrame(()=>{
   results.focus({preventScroll:true});
   results.scrollIntoView({behavior:behavior(),block:'start'});
   if(!reduced.matches&&results.animate)results.animate([{opacity:.55,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'});
   const comparison=results.querySelector('.comparison');
   const price=comparison?.querySelector('input');
   if(price&&!price.value){
    comparison.classList.add('price-invitation');
    // Keep focus on the result; do not open a mobile keyboard automatically.
    const label=comparison.querySelector('label');
    if(label)label.setAttribute('title','Indtast kundens Fuldpakke-pris for at sammenligne');
   }
  });
 }
 // Existing onclick completes calculation first. Price edits do not move the page.
 action.addEventListener('click',presentResult);
 document.getElementById('sportNeedInput').addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key==='Enter')presentResult();
 });
})();
