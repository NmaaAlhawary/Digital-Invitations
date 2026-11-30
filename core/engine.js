/* Invitation engine — renders every section from window.INVITE.
   Each design only supplies its intro scene (#intro) + theme.css.
   Anything with [data-open] opens the invitation. */
(function () {
  const C = window.INVITE;
  const $ = (s, r = document) => r.querySelector(s);
  const ar = (n) => Number(n).toLocaleString('ar-EG', { useGrouping: false });
  const pad = (n) => String(n).padStart(2, '0').replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- occasion defaults (any of these can be overridden in config.js) ----------
  const RUM = { text: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا<br>وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً', ref: 'سورة الروم' };
  const OCCASIONS = {
    wedding: { eyebrow: 'دعوة زفاف', event: 'حفل زفاف', en: 'Wedding Invitation', verse: RUM, countdown: 'كم بقي على يومنا المنتظر؟', program: 'برنامج ليلة العمر' },
    engagement: { eyebrow: 'دعوة خطوبة', event: 'حفل خطوبة', en: 'Engagement Party', verse: RUM, countdown: 'كم بقي على يومنا المنتظر؟', program: 'برنامج الحفل' },
    graduation: { eyebrow: 'دعوة حفل تخرّج', event: 'حفل تخرّج', en: 'Graduation Party', verse: { text: 'وَقُل رَّبِّ زِدْنِي عِلْمًا', ref: 'سورة طه' }, countdown: 'كم بقي على الاحتفال؟', program: 'برنامج الحفل' },
    birthday: { eyebrow: 'دعوة عيد ميلاد', event: 'حفلة عيد ميلاد', en: 'Birthday Party', verse: null, countdown: 'العدّ التنازلي للحفلة', program: 'برنامج الحفلة' },
    henna: { eyebrow: 'دعوة ليلة الحنّاء', event: 'ليلة حنّاء', en: 'Henna Night', verse: null, countdown: 'كم بقي على ليلة الحنّاء؟', program: 'برنامج السهرة' },
    iftar: { eyebrow: 'دعوة إفطار رمضاني', event: 'إفطار رمضاني', en: 'Iftar Invitation', verse: { text: 'شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ', ref: 'سورة البقرة' }, countdown: 'كم بقي على موعد الإفطار؟', program: 'برنامج الأمسية' },
    savedate: { eyebrow: 'احجزوا التاريخ', event: 'حفل زفاف', en: 'Save the Date', verse: null, countdown: 'كم بقي على يومنا المنتظر؟', program: 'برنامج اليوم' },
    baby: { eyebrow: 'أهلاً بالمولود الجديد', event: 'حفل استقبال المولود', en: 'Baby Welcome', verse: { text: 'الْمَالُ وَالْبَنُونَ زِينَةُ الْحَيَاةِ الدُّنْيَا', ref: 'سورة الكهف' }, countdown: 'كم بقي على اللقاء؟', program: 'برنامج الحفل' },
  };
  // colour variants: INVITE.vars = { '--accent': '#c4527a', ... }
  Object.entries(C.vars || {}).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));

  const O = { ...(OCCASIONS[C.occasion] || OCCASIONS.wedding), ...(C.labels || {}) };
  if (C.verse === false) O.verse = null;
  else if (typeof C.verse === 'object') O.verse = C.verse;

  // one honoree (birthday, graduation, baby) or a couple (groom + bride)
  const people = C.people || [C.groom, C.bride];
  const peopleAr = C.peopleAr || [C.groomAr, C.brideAr];
  const namesEn = people.join(' & ');
  const namesAr = peopleAr.join(' و ');
  const eventTitle = `${O.event} ${namesAr}`;

  document.title = `${namesEn} | ${O.en}`;

  // ---------- personal guest name (?to=Ahmad) ----------
  const guest = new URLSearchParams(location.search).get('to');
  document.querySelectorAll('[data-guest]').forEach((el) => {
    if (guest) el.textContent = `إلى: ${guest}`;
    else el.remove();
  });
  document.querySelectorAll('[data-monogram]').forEach((el) => (el.textContent = people.map((p) => p[0]).join('')));
  document.querySelectorAll('[data-names]').forEach((el) => (el.textContent = namesEn));
  document.querySelectorAll('[data-names-ar]').forEach((el) => (el.textContent = namesAr));
  document.querySelectorAll('[data-eyebrow]').forEach((el) => (el.textContent = O.eyebrow));

  // ---------- content ----------
  const icons = {
    kids: '<path d="M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm-4 15v-6H6l2-7h8l2 7h-2v6"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    dress: '<path d="M9 3h6l-1 5 4 13H6l4-13Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true">${icons[k] || icons.heart}</svg>`;
  const divider = '<div class="divider" aria-hidden="true"><span></span><i></i><span></span></div>';

  const sections = [];

  sections.push(`
    <section class="hero reveal">
      ${O.verse ? `
      <p class="bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
      <p class="verse">${O.verse.text}</p>
      <p class="verse-ref">${esc(O.verse.ref)}</p>
      ${divider}` : ''}
      <p class="eyebrow">${esc(O.eyebrow)}</p>
      <h1 class="names${people.length > 1 ? '' : ' single'}">${people.map((p) => `<span>${esc(p)}</span>`).join('<em>&amp;</em>')}</h1>
      <p class="names-ar">${esc(namesAr)}</p>
      ${C.subtitle ? `<p class="subtitle">${esc(C.subtitle)}</p>` : ''}
      <p class="date-line">${esc(C.dateText)}</p>
    </section>`);

  sections.push(`
    <section class="card reveal">
      <h2>${esc(C.inviteTitle || 'لأن الفرح يكتمل بمن نحب')}</h2>
      <p class="lead">${esc(C.inviteText)}</p>
      ${C.families ? `<div class="families">${C.families.map((f) => `<div><small>${esc(f.label)}</small><strong>${esc(f.name)}</strong></div>`).join('')}</div>` : ''}
    </section>`);

  sections.push(`
    <section class="card reveal">
      <h2>${esc(O.countdown)}</h2>
      <div class="countdown" id="countdown">
        ${['يوم', 'ساعة', 'دقيقة', 'ثانية'].map((l, i) => `<div><b data-cd="${i}">٠٠</b><small>${l}</small></div>`).join('')}
      </div>
      <button class="btn ghost" id="addCal">${icon('clock')} أضف الموعد للتقويم</button>
    </section>`);

  if (C.schedule?.length) sections.push(`
    <section class="card reveal">
      <h2>${esc(O.program)}</h2>
      <ol class="timeline">
        ${C.schedule.map((s) => `<li><time>${esc(s.time)}</time><div><strong>${esc(s.title)}</strong>${s.note ? `<p>${esc(s.note)}</p>` : ''}</div></li>`).join('')}
      </ol>
    </section>`);

  if (C.notes?.length) sections.push(`
    <section class="card reveal">
      <h2>ملاحظات من القلب</h2>
      <div class="notes">
        ${C.notes.map((n) => `<div class="note">${icon(n.icon)}<div><strong>${esc(n.title)}</strong><p>${esc(n.text)}</p></div></div>`).join('')}
      </div>
    </section>`);

  const v = C.venue;
  const mapQ = encodeURIComponent(v.query || `${v.name} ${v.address}`);
  sections.push(`
    <section class="card reveal">
      <h2>وين رح نحتفل؟</h2>
      ${icon('pin')}
      <p class="venue-name">${esc(v.name)}</p>
      <p class="muted">${esc(v.address)}</p>
      <div class="map"><iframe loading="lazy" title="map" src="https://maps.google.com/maps?q=${mapQ}&z=15&output=embed"></iframe></div>
      <a class="btn" target="_blank" rel="noopener" href="${esc(v.mapUrl || `https://www.google.com/maps/search/?api=1&query=${mapQ}`)}">فتح في خرائط جوجل</a>
    </section>`);

  sections.push(`
    <section class="card reveal" id="rsvp">
      <h2>ردّكم مهم إلنا</h2>
      <p class="muted">${esc(C.rsvp.text || 'لأن الأماكن محدودة، نرجو تأكيد حضوركم أو اعتذاركم')}${C.rsvp.deadline ? ` قبل <b>${esc(C.rsvp.deadline)}</b>` : ''}</p>
      <form id="rsvpForm" novalidate>
        <label>الاسم الكامل<input name="name" required autocomplete="name" value="${esc(guest || '')}"></label>
        <fieldset>
          <legend>رح تكونوا معنا؟</legend>
          <label class="choice"><input type="radio" name="attend" value="yes" checked><span>أكيد، رح نكون معكم!</span></label>
          <label class="choice"><input type="radio" name="attend" value="no"><span>للأسف، نعتذر عن الحضور</span></label>
        </fieldset>
        <label class="guests">عدد الضيوف<input name="count" type="number" min="1" max="${C.rsvp.maxGuests || 10}" value="1" inputmode="numeric"></label>
        <label>${esc(O.messageLabel || (people.length > 1 ? 'كلمة حلوة للعروسين' : 'كلمة حلوة'))} <small>(اختياري)</small><textarea name="message" rows="3"></textarea></label>
        <p class="err" id="rsvpErr" role="alert"></p>
        <button class="btn" type="submit">إرسال الرد عبر الواتساب</button>
      </form>
      <div class="sent" id="rsvpSent" hidden>
        <strong>ضلّت خطوة صغيرة!</strong>
        <p>رسالتكم جاهزة، اضغطوا إرسال داخل الواتساب حتى يوصلنا ردّكم.</p>
        <button class="btn ghost" id="rsvpBack" type="button">العودة إلى النموذج</button>
      </div>
    </section>`);

  sections.push(`
    <footer class="end reveal">
      ${divider}
      <p class="names small">${people.map((p) => `<span>${esc(p)}</span>`).join('<em>&amp;</em>')}</p>
      <p>${esc(C.closing || 'فرحتنا ما بتكمل إلا بوجودكم معنا')}</p>
      ${C.brand ? `<a class="brand" href="${esc(C.brand.url || '#')}" target="_blank" rel="noopener">${esc(C.brand.name)}</a>` : ''}
    </footer>`);

  $('#content').innerHTML = sections.join('');

  // ---------- countdown ----------
  const target = new Date(C.date).getTime();
  const cells = [...document.querySelectorAll('[data-cd]')];
  const tick = () => {
    let d = Math.max(0, target - Date.now()) / 1000;
    const parts = [Math.floor(d / 86400), Math.floor((d % 86400) / 3600), Math.floor((d % 3600) / 60), Math.floor(d % 60)];
    parts.forEach((p, i) => (cells[i].textContent = i === 0 ? ar(p) : pad(p)));
  };
  tick();
  setInterval(tick, 1000);

  // ---------- add to calendar (.ics) ----------
  $('#addCal').addEventListener('click', () => {
    const start = new Date(C.date);
    const end = new Date(start.getTime() + 5 * 3600e3);
    const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//invite//EN', 'BEGIN:VEVENT',
      `UID:${f(start)}-${people.join('-')}`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
      `SUMMARY:${eventTitle}`, `LOCATION:${v.name} - ${v.address}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `${people.join('-')}-invitation.ics`;
    a.click();
  });

  // ---------- RSVP → WhatsApp ----------
  const form = $('#rsvpForm');
  const attendYes = () => form.attend.value === 'yes';
  form.addEventListener('change', () => form.querySelector('.guests').classList.toggle('off', !attendYes()));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('#rsvpErr');
    const name = form.name.value.trim();
    const count = parseInt(form.count.value, 10);
    if (!name) return (err.textContent = 'يرجى كتابة الاسم');
    if (attendYes() && !(count >= 1 && count <= (C.rsvp.maxGuests || 10))) return (err.textContent = 'يرجى إدخال عدد صحيح من الضيوف');
    err.textContent = '';
    const msg = [
      `تأكيد حضور ${eventTitle}`,
      `الاسم: ${name}`,
      `الحضور: ${attendYes() ? 'نعم، نتشرف بالحضور' : 'نعتذر عن الحضور'}`,
      attendYes() ? `عدد الضيوف: ${count}` : null,
      `رسالة: ${form.message.value.trim() || 'لا توجد رسالة'}`,
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${C.rsvp.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    form.hidden = true;
    $('#rsvpSent').hidden = false;
  });
  $('#rsvpBack').addEventListener('click', () => { form.hidden = false; $('#rsvpSent').hidden = true; });

  // ---------- reveal on scroll ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // ---------- music ----------
  let audio;
  if (C.music) {
    audio = new Audio(C.music);
    audio.loop = true;
    const b = document.createElement('button');
    b.className = 'music';
    b.setAttribute('aria-label', 'تشغيل/إيقاف الموسيقى');
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
    b.onclick = () => (audio.paused ? audio.play() : audio.pause());
    audio.onplay = () => b.classList.add('on');
    audio.onpause = () => b.classList.remove('on');
    document.body.append(b);
  }

  // ---------- open ----------
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    document.body.classList.add('opening');
    document.dispatchEvent(new Event('invite:opening'));
    audio?.play().catch(() => {});
    setTimeout(() => {
      document.body.classList.add('opened');
      window.scrollTo(0, 0);
    }, C.openDelay ?? 2600);
  };
  document.querySelectorAll('[data-open]').forEach((el) => {
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open()));
  });
  if (new URLSearchParams(location.search).has('open')) { C.openDelay = 0; open(); }
  // shop showcase: open by itself after a moment
  if (new URLSearchParams(location.search).has('autoplay')) setTimeout(open, 1400);
})();
