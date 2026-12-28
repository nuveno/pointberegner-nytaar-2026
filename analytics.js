/* V43 – Google Analytics 4, med samtykke og privacy-safe events */
(function(){
  'use strict';

  const cfg = window.YS_ANALYTICS || {};
  const measurementId = String(cfg.measurementId || '').trim().toUpperCase();
  const configured = /^G-[A-Z0-9]+$/.test(measurementId) && measurementId !== 'G-XXXXXXXXXX';
  const consentKey = 'ysAnalyticsConsentV1';

  let loaded = false;

  function safeGet(key){
    try { return localStorage.getItem(key); } catch(e) { return null; }
  }
  function safeSet(key,value){
    try { localStorage.setItem(key,value); } catch(e) {}
  }

  function pageTool(){
    const p = location.pathname.toLowerCase();
    if(p.includes('/sport/')) return 'sport_hjaelp';
    if(p.includes('/faste-pakker/')) return 'faste_pakker';
    try{
      if(typeof activeMode !== 'undefined' && activeMode === 'legacy') return 'legacy';
    }catch(e){}
    return 'yousee_play';
  }

  function sanitizeParams(params){
    const safe = {};
    const blocked = /name|email|mail|message|text|query|search|customer|kunde|address|telefon|phone/i;
    Object.entries(params || {}).forEach(([k,v])=>{
      if(blocked.test(k)) return;
      if(['string','number','boolean'].includes(typeof v)){
        const value = String(v).slice(0,100);
        safe[k] = value;
      }
    });
    return safe;
  }

  window.ysTrack = function(eventName, params){
    if(!configured || !loaded || typeof window.gtag !== 'function') return;
    const name = String(eventName || '')
      .toLowerCase()
      .replace(/[^a-z0-9_]/g,'_')
      .slice(0,40);
    if(!name) return;
    window.gtag('event', name, sanitizeParams(params));
  };

  function loadGoogleAnalytics(){
    if(!configured || loaded) return;
    loaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);

    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view: true
    });

    setTimeout(()=>{
      window.ysTrack('tool_view', {tool: pageTool()});
    }, 0);
  }

  function clearGACookies(){
    const names = document.cookie.split(';')
      .map(x=>x.split('=')[0].trim())
      .filter(n=>n === '_ga' || n.startsWith('_ga_'));
    const hostParts = location.hostname.split('.');
    const domains = ['', location.hostname, '.' + location.hostname];
    if(hostParts.length >= 2){
      const root = hostParts.slice(-2).join('.');
      domains.push(root, '.' + root);
    }
    names.forEach(name=>{
      domains.forEach(domain=>{
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax' + (domain ? '; domain=' + domain : '');
      });
    });
  }

  function setConsent(value){
    const old = safeGet(consentKey);
    safeSet(consentKey, value);
    hideConsent();
    if(value === 'granted'){
      loadGoogleAnalytics();
    }else{
      clearGACookies();
      if(old === 'granted' && loaded) location.reload();
    }
  }

  function consentStyles(){
    if(document.getElementById('ysAnalyticsStyle')) return;
    const style = document.createElement('style');
    style.id = 'ysAnalyticsStyle';
    style.textContent = `
      .ys-analytics-consent{
        position:fixed;left:16px;right:16px;bottom:16px;z-index:10000;
        max-width:720px;margin:auto;background:#151b17;color:#fff;
        border:1px solid rgba(255,255,255,.12);border-radius:16px;
        box-shadow:0 18px 50px rgba(0,0,0,.22);padding:14px 15px;
        font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      }
      .ys-analytics-consent strong{display:block;font-size:13px;margin-bottom:4px}
      .ys-analytics-consent p{margin:0;color:#cdd3ce;font-size:10px;line-height:1.5}
      .ys-analytics-actions{display:flex;gap:7px;justify-content:flex-end;margin-top:11px}
      .ys-analytics-actions button{border:0;border-radius:9px;padding:8px 10px;font-size:10px;font-weight:800;cursor:pointer}
      .ys-analytics-no{background:#2b322d;color:#fff}
      .ys-analytics-yes{background:#00d639;color:#111}      @media(max-width:600px){
        .ys-analytics-actions{display:grid;grid-template-columns:1fr 1fr}
        .ys-analytics-actions button{width:100%}
      }
    `;
    document.head.appendChild(style);
  }

  function showConsent(){
    if(!configured) return;
    consentStyles();
    let box = document.getElementById('ysAnalyticsConsent');
    if(!box){
      box = document.createElement('div');
      box.id = 'ysAnalyticsConsent';
      box.className = 'ys-analytics-consent';
      box.innerHTML = `
        <strong>Brugsstatistik</strong>
        <p>Google Analytics kan hjælpe med at se, hvor mange der bruger siden og hvilke værktøjer der bliver brugt. Vi sender ikke kundens fritekst, søgninger, navn eller mail som Analytics-events.</p>
        <div class="ys-analytics-actions">
          <button class="ys-analytics-no" type="button">Kun nødvendige</button>
          <button class="ys-analytics-yes" type="button">Tillad statistik</button>
        </div>
      `;
      document.body.appendChild(box);
      box.querySelector('.ys-analytics-no').onclick = ()=>setConsent('denied');
      box.querySelector('.ys-analytics-yes').onclick = ()=>setConsent('granted');
    }
    box.hidden = false;
  }

  function hideConsent(){
    const box = document.getElementById('ysAnalyticsConsent');
    if(box) box.hidden = true;
  }
  function attachEventTracking(){
    document.addEventListener('click', e=>{
      const el = e.target.closest('button,a');
      if(!el) return;

      const id = el.id || '';
      if(id === 'modePlayBtn') window.ysTrack('tool_mode_change',{mode:'yousee_play'});
      if(id === 'modeLegacyBtn') window.ysTrack('tool_mode_change',{mode:'legacy'});
      if(id === 'modeSportBtn') window.ysTrack('tool_navigation',{target:'sport_hjaelp'});
      if(id === 'copyBtn') window.ysTrack('copy_overview',{tool:pageTool()});
      if(id === 'providerPriceOpen') window.ysTrack('provider_price_open',{tool:'yousee_play'});
      if(id === 'feedbackBtn') window.ysTrack('feedback_open',{tool:pageTool()});
      if(id === 'sportAnalyzeBtn'){
        let full = false, noAds = false;
        try{
          full = !!document.getElementById('sportFull')?.checked;
          noAds = !!document.getElementById('sportNoAds')?.checked;
        }catch(err){}
        window.ysTrack('sport_analyze',{full_coverage:full,no_ads:noAds});
      }
      if(id === 'sportResetBtn') window.ysTrack('sport_reset',{tool:'sport_hjaelp'});
      if(id === 'resetBtn') window.ysTrack('calculator_reset',{tool:pageTool()});

      const pack = el.getAttribute('data-package');
      if(pack) window.ysTrack('fixed_package_filter',{package:pack});

      const onclick = el.getAttribute('onclick') || '';
      if(onclick.includes('faste-pakker')) window.ysTrack('tool_navigation',{target:'faste_pakker'});
      if(onclick.includes('sport')) window.ysTrack('tool_navigation',{target:'sport_hjaelp'});
    }, {passive:true});
  }

  function init(){
    attachEventTracking();

    if(!configured){
      console.info('[Analytics] Klar, men mangler et gyldigt GA4 Measurement ID i analytics-config.js.');
      return;
    }


    const consent = safeGet(consentKey);
    if(consent === 'granted') loadGoogleAnalytics();
    else if(consent !== 'denied') showConsent();
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
