/* Isolated from the Play / Bland Selv point calculations. */
(function () {
  'use strict';
  const data = window.YS_STREAM_DATA;
  const $ = id => document.getElementById(id);
  const money = value => new Intl.NumberFormat('da-DK', {maximumFractionDigits: 2}).format(value) + ' kr.';
  const adjustment = value => (value > 0 ? '+' : value < 0 ? '−' : '+') + money(Math.abs(value));
  const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let mobile = null, enabled = false;
  const selected = new Map();
  // Unknown variants never silently become a zero-kroner verified surcharge.
  function calculate() {
    const eligible = mobile && mobile.price >= data.minimumMobile;
    const active = Boolean(enabled && eligible);
    let upgrades = 0, pending = 0;
    if (active) selected.forEach((variantId, id) => {
      const service = data.services.find(s => s.id === id);
      const variant = service.variants.find(v => v.id === variantId);
      if (!variant || !Number.isFinite(variant.surcharge)) pending++;
      else upgrades += variant.surcharge;
    });
    const base = active ? data.basePrice : 0;
    const extras = active ? Math.max(0, selected.size - data.included) * data.extraPrice : 0;
    return {active, base, extras, upgrades, pending, total:(mobile ? mobile.price : 0) + base + extras + upgrades};
  }
  $('mobiles').innerHTML = data.mobiles.map(m => `<label class="mobile-choice"><input type="radio" name="mobile" value="${escape(m.id)}"><span><strong>${escape(m.name)}</strong><small>Fri tale og sms · ${m.roaming} GB roaming<br>YouSee Musik og MobilSikker</small><span class="mobile-price">${money(m.price)} <small>/md.</small></span></span></label>`).join('');
  $('services').innerHTML = data.services.map(s => `<article class="service" id="service-${escape(s.id)}"><button class="service-button" type="button" data-service="${escape(s.id)}" aria-pressed="false" aria-label="Vælg ${escape(s.name)}"><img src="${escape(s.logo)}" alt="" loading="lazy"><strong>${escape(s.name)}</strong><span class="service-check">+ Vælg tjeneste</span></button><div class="variant-options"><span class="variant-unselected">Vælg tjenesten for at tilpasse din variant.</span><button class="variant-edit" type="button" data-edit="${escape(s.id)}" aria-haspopup="dialog" hidden><span class="variant-summary"><small>VALGT VARIANT</small><strong class="variant-name"></strong><span class="variant-cost"></span></span><span class="variant-edit-label">Skift variant →</span></button></div><p class="chosen-description" hidden></p></article>`).join('');
  let editingService = null, variantOpener = null;
  const dialog = $('variantDialog');
  function openVariants(id, opener) {
    if (!selected.has(id)) return;
    editingService = data.services.find(s => s.id === id);
    variantOpener = opener;
    $('variantTitle').textContent = editingService.name + ' · Vælg variant';
    $('variantChoices').innerHTML = editingService.variants.map(v => `<label class="variant-card"><input type="radio" name="dialog-variant" data-variant="${escape(id)}" value="${escape(v.id)}" ${selected.get(id) === v.id ? 'checked' : ''}><span class="variant-copy"><strong>${escape(v.name)}</strong><span>${escape(v.description || '')}</span><b class="${v.surcharge < 0 ? 'variant-saving' : ''}">${adjustment(v.surcharge)}/md.${v.surcharge === 0 ? ' · Standardvalg' : ''}</b></span></label>`).join('');
    updateDialogPrice();
    dialog.showModal();
    document.body.classList.add('variant-dialog-open');
    $('variantChoices').scrollTop = 0;
    $('variantTitle').focus({preventScroll:true});
  }
  function updateDialogPrice() { $('dialogTotal').textContent = money(calculate().total) + '/md.'; }
  $('variantChoices').addEventListener('change', event => {
    const input = event.target.closest('[data-variant]');
    if (!input || !editingService || input.dataset.variant !== editingService.id) return;
    if (!editingService.variants.some(v => v.id === input.value)) return;
    selected.set(editingService.id, input.value); render(); updateDialogPrice();
  });
  $('closeVariants').addEventListener('click', () => dialog.close());
  $('doneVariants').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('variant-dialog-open');
    variantOpener?.focus({preventScroll:true});
    editingService = null;
  });
  function goToStep(id) {
    const target = $(id);
    target.focus({preventScroll: true});
    target.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
  }
  function render() {
    const result = calculate();
    $('enableStream').disabled = !mobile || mobile.price < data.minimumMobile;
    $('enableStream').checked = enabled;
    $('enableHint').textContent = !mobile ? 'Vælg først et mobilabonnement.' : 'Streaming kan tilføjes og fjernes fra beregningen.';
    $('serviceSection').hidden = !result.active;
    $('selectionCount').textContent = `${selected.size} valgt · ${Math.max(0, data.included - selected.size)} inkluderede valg tilbage` + (selected.size > data.included ? ` · ${selected.size - data.included} ekstra` : '');
    data.services.forEach(s => {
      const card = $('service-' + s.id), chosen = selected.has(s.id), button = card.querySelector('button');
      card.classList.toggle('selected', chosen);
      button.setAttribute('aria-pressed', String(chosen));
      button.setAttribute('aria-label', (chosen ? 'Fjern ' : 'Vælg ') + s.name);
      card.querySelector('.service-check').textContent = chosen ? '✓ Valgt' : '+ Vælg tjeneste';
      card.querySelector('[data-edit]').hidden = !chosen;
      card.querySelector('.variant-unselected').hidden = chosen;
      const variantId = chosen ? selected.get(s.id) : s.defaultVariant;
      card.querySelectorAll('[data-variant]').forEach(input => { input.checked = input.value === variantId; });
      const variant = s.variants.find(v => v.id === variantId);
      card.querySelector('.variant-name').textContent = variant?.name || 'Vælg variant';
      card.querySelector('.variant-cost').textContent = variant ? adjustment(variant.surcharge) + '/md.' : '';
      const description = card.querySelector('.chosen-description');
      description.textContent = chosen ? variant?.description || '' : '';
      description.hidden = !chosen;
      card.querySelector('[data-edit]').setAttribute('aria-label', 'Skift variant for ' + s.name);
    });
    const incomplete = result.active && (result.pending > 0 || selected.size < data.included);
    $('total').innerHTML = mobile ? `${money(result.total)} <small>/md.</small>` : '—';
    $('totalHint').textContent = !mobile ? 'Vælg et mobilabonnement for at starte.' : incomplete ? (result.pending ? 'Prisen afventer et gyldigt variantvalg.' : 'Foreløbig pris – vælg begge inkluderede tjenester.') : 'Samlet normalpris pr. måned.';
    const rows = mobile ? [[mobile.name + ' mobil', money(mobile.price)]] : [];
    if (result.active) {
      rows.push(['YouSee Stream · 2 tjenester', money(result.base)], ['Ekstra tjenester · ' + Math.max(0, selected.size-data.included) + ' × ' + data.extraPrice + ' kr.', money(result.extras)]);
      rows.push(['Varianter · tillæg/fradrag', result.pending ? 'Ikke afklaret' : adjustment(result.upgrades)]);
    }
    $('breakdown').innerHTML = rows.map(([name,value]) => `<div class="price-row"><span>${escape(name)}</span><b>${escape(value)}</b></div>`).join('');
    $('selectedList').innerHTML = result.active && selected.size ? '<ul class="selected-list">' + [...selected].map(([id,variantId]) => {
      const service = data.services.find(s => s.id === id), variant = service.variants.find(v => v.id === variantId);
      return `<li>✓ ${escape(service.name)}<br>${variant ? escape(variant.name) + ' · ' + adjustment(variant.surcharge) + '/md.' : 'Variant og tillæg afventer'}</li>`;
    }).join('') + '</ul>' : '';
    $('status').textContent = !result.active ? '' : selected.size < data.included ? `Vælg ${data.included-selected.size} tjeneste${data.included-selected.size === 1 ? '' : 'r'} mere for at udfylde pakken.` : result.pending ? 'Slutprisen kan først beregnes, når varianter og tillæg er bekræftet.' : 'Alle inkluderede valg er udfyldt.';
  }
  $('mobiles').addEventListener('change', event => { mobile = data.mobiles.find(m => m.id === event.target.value) || null; if (!mobile || mobile.price < data.minimumMobile) enabled = false; render(); if (mobile) goToStep('streamStep'); });
  $('enableStream').addEventListener('change', event => { enabled = event.target.checked && Boolean(mobile && mobile.price >= data.minimumMobile); render(); if (enabled) goToStep('serviceSection'); });
  $('services').addEventListener('click', event => {
    const edit = event.target.closest('[data-edit]');
    if (edit && enabled) { openVariants(edit.dataset.edit, edit); return; }
    const button = event.target.closest('[data-service]');
    if (!button || !enabled) return;
    const id = button.dataset.service;
    if (selected.has(id)) selected.delete(id);
    else selected.set(id, data.services.find(s => s.id === id).defaultVariant || null);
    render();
  });
  $('reset').addEventListener('click', () => { mobile = null; enabled = false; selected.clear(); document.querySelectorAll('[name="mobile"]').forEach(input => { input.checked = false; });  render(); $('mobiles').querySelector('input').focus(); });
  $('backToTop').addEventListener('click', () => goToStep('pageTop'));
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => { try { localStorage.setItem('ysCalcMode',button.dataset.mode); } catch (_) {} location.href = '../index.html'; }));
  render();
})();
