(function () {
  const S = window.SHOP, D = window.DESIGNS;
  const $ = (s) => document.querySelector(s);
  const occName = Object.fromEntries(window.OCCASIONS);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const thumb = (id) => `shop/thumbs/${id}.jpg`;
  const url = (id) => `designs/${id}/`;

  document.querySelectorAll('[data-shop]').forEach((el) => (el.textContent = S[el.dataset.shop] || ''));
  document.title = `${S.brand} | دعوات إلكترونية`;
  $('#waFloat').href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent('مرحبا، حابب أستفسر عن الدعوات الإلكترونية')}`;

  // ---------- filter chips + grid ----------
  let filter = 'all';
  const counts = D.reduce((m, d) => ((m[d.occ] = (m[d.occ] || 0) + 1), m), {});
  $('#chips').innerHTML = window.OCCASIONS.filter(([k]) => k === 'all' || counts[k])
    .map(([k, v]) => `<button role="tab" data-f="${k}" aria-selected="${k === 'all'}">${v}<small>${k === 'all' ? D.length : counts[k]}</small></button>`).join('');
  $('#chips').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    filter = b.dataset.f;
    document.querySelectorAll('#chips button').forEach((x) => x.setAttribute('aria-selected', x === b));
    renderGrid();
  });
  const renderGrid = () => {
    $('#grid').innerHTML = D.filter((d) => filter === 'all' || d.occ === filter).map((d) => `
      <article class="card">
        <button class="thumb" data-preview="${d.id}" aria-label="معاينة ${esc(d.ar)}">
          <img src="${thumb(d.id)}" alt="" loading="lazy" />
          ${d.tag ? `<span class="tag">${esc(d.tag)}</span>` : ''}
          <span class="play">▶ جرّبوها</span>
        </button>
        <h3>${esc(d.ar)}</h3>
        <span class="en">${esc(d.en)} · ${esc(occName[d.occ])}</span>
        <p>${esc(d.desc)}</p>
        <div class="actions">
          <button class="btn ghost" data-preview="${d.id}">معاينة</button>
          <button class="btn" data-choose="${d.id}">اختيار</button>
        </div>
      </article>`).join('');
  };
  renderGrid();

  // ---------- preview dialog ----------
  const dlg = $('#preview');
  let current;
  const openPreview = (id) => {
    const d = D.find((x) => x.id === id);
    current = id;
    $('#pvFrame').src = url(id);
    $('#pvName').textContent = d.ar;
    $('#pvOcc').textContent = `${occName[d.occ]} · ${d.en}`;
    $('#pvDesc').textContent = d.desc;
    $('#pvOpen').href = url(id);
    dlg.showModal();
  };
  const closePreview = () => { dlg.close(); $('#pvFrame').src = 'about:blank'; };
  $('#pvClose').onclick = closePreview;
  dlg.addEventListener('click', (e) => e.target === dlg && closePreview());
  dlg.addEventListener('cancel', () => ($('#pvFrame').src = 'about:blank'));
  $('#pvReplay').onclick = () => ($('#pvFrame').src = url(current));
  $('#pvChoose').onclick = () => { closePreview(); choose(current); };
  $('#previewChosen').onclick = () => openPreview(form.design.value);

  document.addEventListener('click', (e) => {
    const p = e.target.closest('[data-preview]');
    if (p) return openPreview(p.dataset.preview);
    const c = e.target.closest('[data-choose]');
    if (c) choose(c.dataset.choose);
    const k = e.target.closest('[data-package]');
    if (k) { form.package.value = k.dataset.package; updateTotal(); $('#order').scrollIntoView(); }
  });

  // ---------- packages ----------
  $('#pkGrid').innerHTML = S.packages.map((p) => `
    <div class="pk ${p.popular ? 'popular' : ''}">
      ${p.popular ? '<span class="badge">الأكثر اختياراً</span>' : ''}
      <h3>${esc(p.name)}</h3>
      <p class="price">${p.price} <small>${esc(S.currency)}</small></p>
      <ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <button class="btn ${p.popular ? '' : 'ghost'}" data-package="${p.id}">اختيار ${esc(p.name)}</button>
    </div>`).join('');

  // ---------- order form ----------
  const form = $('#orderForm');
  form.design.innerHTML = window.OCCASIONS.filter(([k]) => k !== 'all' && counts[k]).map(([k, v]) =>
    `<optgroup label="${v}">${D.filter((d) => d.occ === k).map((d) => `<option value="${d.id}">${esc(d.ar)} – ${esc(d.en)}</option>`).join('')}</optgroup>`).join('');
  $('#pkPick').insertAdjacentHTML('beforeend', S.packages.map((p) =>
    `<label><input type="radio" name="package" value="${p.id}" ${p.popular ? 'checked' : ''}><b>${esc(p.name)}</b><span>${p.price} ${esc(S.currency)}</span></label>`).join(''));

  const updateChosen = () => { $('#chosenImg').src = thumb(form.design.value); };
  const updateTotal = () => {
    const p = S.packages.find((x) => x.id === form.package.value);
    $('#total').textContent = p ? `${p.price} ${S.currency}` : '';
  };
  function choose(id) {
    form.design.value = id;
    updateChosen();
    $('#order').scrollIntoView();
  }
  form.design.addEventListener('change', updateChosen);
  form.addEventListener('change', updateTotal);
  const pre = new URLSearchParams(location.search).get('design');
  form.design.value = D.some((d) => d.id === pre) ? pre : D[0].id;
  updateChosen();
  updateTotal();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const missing = [...form.querySelectorAll('[required]')].find((el) => !el.value.trim());
    if (missing) {
      $('#orderErr').textContent = `يرجى تعبئة: ${missing.closest('label')?.firstChild.textContent.trim() || 'الحقول المطلوبة'}`;
      return missing.focus();
    }
    $('#orderErr').textContent = '';
    const f = Object.fromEntries(new FormData(form));
    const d = D.find((x) => x.id === f.design);
    const p = S.packages.find((x) => x.id === f.package);
    const msg = [
      '🧾 طلب دعوة إلكترونية جديد',
      `التصميم: ${d.ar} (${d.en})`,
      `المناسبة: ${occName[d.occ]}`,
      `الباقة: ${p.name} – ${p.price} ${S.currency}`,
      '',
      `الأسماء: ${f.namesAr}${f.namesEn ? ` / ${f.namesEn}` : ''}`,
      `التاريخ: ${f.date}${f.time ? ` الساعة ${f.time}` : ''}`,
      `المكان: ${f.venue}`,
      f.map ? `الخريطة: ${f.map}` : null,
      f.rsvpPhone ? `واتساب الردود: ${f.rsvpPhone}` : null,
      f.extra ? `تفاصيل: ${f.extra}` : null,
      '',
      `الزبون: ${f.customer} – ${f.phone}`,
    ].filter((x) => x !== null).join('\n');
    window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    form.hidden = true;
    $('#orderSent').hidden = false;
  });
  $('#orderBack').onclick = () => { form.hidden = false; $('#orderSent').hidden = true; };
})();
