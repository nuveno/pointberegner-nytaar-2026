(() => {
 const data=window.YS_CATALOG,base=new URL('../',document.currentScript.src);
 let labels=document.querySelectorAll('[data-rights-review]');
 if(!labels.length){const footer=document.createElement('p');footer.className='rights-check-date';footer.style.cssText='text-align:center;font-size:12px;color:#58655b;margin:22px 16px;';footer.setAttribute('data-rights-review','');(document.querySelector('main')||document.body).appendChild(footer);labels=[footer]}
 for(const el of labels){el.textContent='Rettighedsoversigt gennemgået '+data.sports.review.date_label+' · ';const a=document.createElement('a');a.href=new URL('rettigheder/index.html',base).href;a.textContent='Se status og kilder';a.style.color='inherit';el.appendChild(a)}
})();
