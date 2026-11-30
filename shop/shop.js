(function () {
  const S = window.SHOP, D = window.DESIGNS;
  const $ = (s) => document.querySelector(s);
  const occName = Object.fromEntries(window.OCCASIONS);
  const occIcon = { wedding: '💍', engagement: '💐', henna: '🌿', graduation: '🎓', birthday: '🎂', baby: '👶', iftar: '🌙' };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const arNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const thumb = (id, open) => `shop/thumbs/${id}${open ? '-open' : ''}.jpg`;
  const url = (id) => `designs/${id}/`;
  const byId = (id) => D.find((d) => d.id === id);

  // ---------- shop settings ----------
  document.querySelectorAll('[data-shop]').forEach((el) => (el.textContent = S[el.dataset.shop] || ''));
  document.title = `${S.brand} | دعوات إلكترونية تفاعلية`;
  $('#year').textContent = new Date().getFullYear();
  $('#statCount').textContent = arNum(D.length);
  const wa = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent('مرحبا، حابب أستفسر عن الدعوات الإلكترونية')}`;
  $('#waFloat').href = wa;
  $('#ctaWa').href = wa;

  // ---------- header + reveal ----------
  const top = $('#top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // ---------- hero: live phone cycling through the best openers ----------
  const showcase = ['classic-envelope', 'olive-lace', 'arabesque-door', 'ring-box', 'lantern-night', 'blooming-arch'];
  let hi = 0;
  const heroFrame = $('#heroFrame');
  const playHero = () => {
    const d = byId(showcase[hi % showcase.length]);
    heroFrame.src = `${url(d.id)}?autoplay`;
    $('#heroName').textContent = `${d.ar} · ${occName[d.occ]}`;
    $('#heroTry').onclick = () => openPreview(d.id);
    hi++;
  };
  playHero();
  let heroTimer = setInterval(playHero, 9000);
  document.addEventListener('visibilitychange', () => {
    clearInterval(heroTimer);
    if (!document.hidden) heroTimer = setInterval(playHero, 9000);
  });

  // ---------- occasions + chips + grid ----------
  let filter = 'all';
  const counts = D.reduce((m, d) => ((m[d.occ] = (m[d.occ] || 0) + 1), m), {});
  const occs = window.OCCASIONS.filter(([k]) => k !== 'all' && counts[k]);
  $('#occRow').innerHTML = occs.map(([k, v]) =>
    `<button class="occ" data-filter="${k}"><span aria-hidden="true">${occIcon[k] || '✦'}</span><b>${v}</b><small>${arNum(counts[k])} ${counts[k] > 2 ? 'تصاميم' : 'تصميم'}</small></button>`).join('');
  $('#chips').innerHTML = [['all', 'الكل'], ...occs]
    .map(([k, v]) => `<button role="tab" data-f="${k}" aria-selected="${k === 'all'}">${v}<small>${arNum(k === 'all' ? D.length : counts[k])}</small></button>`).join('');

  const setFilter = (f) => {
    filter = f;
    document.querySelectorAll('#chips button').forEach((x) => x.setAttribute('aria-selected', x.dataset.f === f));
    renderGrid();
  };
  $('#chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setFilter(b.dataset.f); });

  const renderGrid = () => {
    $('#grid').innerHTML = D.filter((d) => filter === 'all' || d.occ === filter).map((d, i) => `
      <article class="card" style="animation-delay:${Math.min(i, 8) * 50}ms">
        <button class="thumb" data-preview="${d.id}" aria-label="جرّبوا تصميم ${esc(d.ar)}">
          <span class="screen">
            <img src="${thumb(d.id)}" alt="" loading="lazy" />
            <img class="after" src="${thumb(d.id, true)}" alt="" loading="lazy" />
          </span>
          ${d.tag ? `<span class="tag">${esc(d.tag)}</span>` : ''}
          <span class="play">▶ جرّبوها</span>
        </button>
        <h3>${esc(d.ar)}</h3>
        <span class="meta">${esc(d.en)}<i>${esc(occName[d.occ])}</i></span>
        <p>${esc(d.desc)}</p>
        <div class="actions">
          <button class="btn btn-ghost" data-preview="${d.id}">معاينة</button>
          <button class="btn" data-choose="${d.id}">اختيار</button>
        </div>
      </article>`).join('');
  };
  renderGrid();

  // ---------- preview dialog ----------
  const dlg = $('#preview');
  let current;
  function openPreview(id) {
    const d = byId(id);
    current = id;
    $('#pvFrame').src = url(id);
    $('#pvName').textContent = d.ar;
    $('#pvOcc').textContent = `${occName[d.occ]} · ${d.en}`;
    $('#pvDesc').textContent = d.desc;
    $('#pvOpen').href = url(id);
    dlg.showModal();
  }
  const closePreview = () => { dlg.close(); $('#pvFrame').src = 'about:blank'; };
  $('#pvClose').onclick = closePreview;
  dlg.addEventListener('click', (e) => e.target === dlg && closePreview());
  dlg.addEventListener('cancel', () => ($('#pvFrame').src = 'about:blank'));
  $('#pvReplay').onclick = () => ($('#pvFrame').src = url(current));
  $('#pvChoose').onclick = () => { closePreview(); choose(current); };
  $('#sumPreview').onclick = () => openPreview(form.design.value);

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-preview],[data-choose],[data-package],[data-filter]');
    if (!t) return;
    if (t.dataset.preview) openPreview(t.dataset.preview);
    else if (t.dataset.choose) choose(t.dataset.choose);
    else if (t.dataset.filter) { setFilter(t.dataset.filter); $('#designs').scrollIntoView(); }
    else if (t.dataset.package) { form.querySelector(`[name=package][value=${t.dataset.package}]`).checked = true; updateSummary(); $('#order').scrollIntoView(); }
  });

  // ---------- packages ----------
  $('#pkGrid').innerHTML = S.packages.map((p) => `
    <div class="pk reveal ${p.popular ? 'popular' : ''}">
      ${p.popular ? '<span class="badge">الأكثر اختياراً</span>' : ''}
      <h3>${esc(p.name)}</h3>
      <p class="price">${arNum(p.price)} <small>${esc(S.currency)}</small></p>
      <span class="per">للدعوة الواحدة، دفعة واحدة</span>
      <ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <button class="btn ${p.popular ? '' : 'btn-ghost'}" data-package="${p.id}">اختيار ${esc(p.name)}</button>
    </div>`).join('');
  document.querySelectorAll('.pk.reveal').forEach((el) => io.observe(el));

  // ---------- order form + live summary ----------
  const form = $('#orderForm');
  form.design.innerHTML = occs.map(([k, v]) =>
    `<optgroup label="${v}">${D.filter((d) => d.occ === k).map((d) => `<option value="${d.id}">${esc(d.ar)} – ${esc(d.en)}</option>`).join('')}</optgroup>`).join('');
  $('#pkPick').innerHTML = S.packages.map((p) =>
    `<label><input type="radio" name="package" value="${p.id}" ${p.popular ? 'checked' : ''}><b>${esc(p.name)}</b><span>${arNum(p.price)} ${esc(S.currency)}</span></label>`).join('');

  function updateSummary() {
    const d = byId(form.design.value);
    const p = S.packages.find((x) => x.id === form.package.value);
    $('#sumImg').src = thumb(d.id);
    $('#sumName').textContent = d.ar;
    $('#sumOcc').textContent = `${occName[d.occ]} · ${d.en}`;
    $('#sumPkg').textContent = p.name;
    $('#sumTotal').textContent = `${arNum(p.price)} ${S.currency}`;
  }
  function choose(id) {
    form.design.value = id;
    updateSummary();
    $('#order').scrollIntoView();
  }
  form.addEventListener('change', updateSummary);
  const pre = new URLSearchParams(location.search).get('design');
  form.design.value = byId(pre) ? pre : 'classic-envelope';
  updateSummary();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const missing = [...form.querySelectorAll('[required]')].find((el) => !el.value.trim());
    if (missing) {
      $('#orderErr').textContent = `يرجى تعبئة: ${missing.closest('label')?.firstChild.textContent.trim() || 'الحقول المطلوبة'}`;
      return missing.focus();
    }
    $('#orderErr').textContent = '';
    const f = Object.fromEntries(new FormData(form));
    const d = byId(f.design);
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
    $('.order-wrap').hidden = true;
    $('#orderSent').hidden = false;
  });
  $('#orderBack').onclick = () => { $('.order-wrap').hidden = false; $('#orderSent').hidden = true; };
})();
