import { DIVISIONS, PRODUCTS, AWARDS, DOCS, CONTACT } from './data.js';

document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const divById = Object.fromEntries(DIVISIONS.map(d => [d.id, d]));
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
$('#yr').textContent = new Date().getFullYear();
$$('[data-count]').forEach(el => { el.textContent = `Browse ${PRODUCTS.length} products`; });

/* ───────── Nav: solid after hero, hides on scroll down, mobile sheet ───────── */
const nav = $('.nav'), menuBtn = $('.menu-btn'), sheet = $('#sheet');
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  nav.classList.toggle('is-solid', y > 40);
  nav.classList.toggle('is-hidden', y > lastY && y > 600 && sheet.hidden);
  lastY = y;
}, { passive: true });
const setSheet = (open) => {
  sheet.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.querySelector('.sr').textContent = open ? 'Close menu' : 'Open menu';
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) sheet.querySelector('a').focus();
};
menuBtn.addEventListener('click', () => setSheet(sheet.hidden));
sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setSheet(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { setSheet(false); menuBtn.focus(); } });

// current-section marker in nav
const navMap = { divisions: 'divisions', products: 'divisions', process: 'process', story: 'process', quality: 'quality', recognition: 'company', company: 'company', contact: 'contact' };
const io = new IntersectionObserver((ents) => {
  ents.forEach(en => {
    if (!en.isIntersecting) return;
    const id = navMap[en.target.id];
    $$('.nav-links a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['divisions', 'products', 'quality', 'recognition', 'company', 'contact'].forEach(id => io.observe(document.getElementById(id)));

/* ───────── Divisions index ───────── */
$('#divList').innerHTML = DIVISIONS.map(d => {
  const n = PRODUCTS.filter(p => p.div === d.id).length;
  return `<li class="div-row"><button class="div-btn" data-div="${d.id}" style="--c:${d.color}">
    <span class="swatch" aria-hidden="true"></span>
    <span class="div-name">${esc(d.name)}</span>
    <span class="div-line">${esc(d.line)}</span>
    <span class="div-count">${n} products</span></button></li>`;
}).join('');
$('#divList').addEventListener('click', (e) => {
  const b = e.target.closest('.div-btn'); if (!b) return;
  setFilter(b.dataset.div);
  $('#products').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});

/* ───────── Product explorer ───────── */
let filter = 'all', query = '';
const chips = $('#chips');
chips.innerHTML = [`<button class="chip" role="radio" aria-checked="true" data-f="all">All</button>`]
  .concat(DIVISIONS.map(d => `<button class="chip" role="radio" aria-checked="false" data-f="${d.id}" style="--c:${d.color}"><i aria-hidden="true"></i>${esc(d.short)}</button>`)).join('');
chips.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) setFilter(c.dataset.f); });
chips.addEventListener('keydown', (e) => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const all = $$('.chip', chips), i = all.indexOf(document.activeElement);
  const n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
  n.focus(); setFilter(n.dataset.f);
});
$('#q').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); render(); });

function setFilter(f) {
  filter = f;
  $$('.chip', chips).forEach(c => { const on = c.dataset.f === f; c.setAttribute('aria-checked', String(on)); c.tabIndex = on ? 0 : -1; });
  render();
}

const specimen = (p) => {
  if (!p.img) return `<span class="ph" aria-hidden="true"></span>`;
  const at = p.at ? ` style="left:${p.at[0]}%;top:${p.at[1]}%"` : '';
  return `<span class="dish"${p.crop ? ` data-crop="${p.crop}"` : ''}><img src="${p.img}"${at} alt="${esc(p.name)} sample, from Chaitanya's product photo" loading="lazy" decoding="async" onerror="this.closest('.dish').replaceWith(Object.assign(document.createElement('span'),{className:'ph'}))"></span>`;
};

function render() {
  const list = PRODUCTS.filter(p => (filter === 'all' || p.div === filter) &&
    (!query || (p.name + ' ' + p.summary + ' ' + p.specs.flat().join(' ') + ' ' + p.uses.join(' ') + ' ' + divById[p.div].name).toLowerCase().includes(query)));
  $('#grid').innerHTML = list.map((p, i) => {
    const d = divById[p.div];
    return `<li class="prod${reduced ? '' : ' is-entering'}" style="--c:${d.color};animation-delay:${Math.min(i, 12) * 25}ms">
      <button data-id="${p.id}" aria-haspopup="dialog">
        <span class="specimen"><span class="dot" aria-hidden="true"></span>${specimen(p)}</span>
        <span class="prod-meta"><span class="prod-name">${esc(p.name)}</span><span class="prod-div">${esc(d.name)}</span>
        <span class="prod-spec">${esc(p.specs[0][0])}: ${esc(p.specs[0][1])}</span></span>
      </button></li>`;
  }).join('');
  $('#empty').hidden = list.length > 0;
  $('#count').textContent = `${list.length} of ${PRODUCTS.length} products` + (filter !== 'all' ? ` in ${divById[filter].name}` : '') + (query ? ` matching “${query}”` : '');
}
render();
$('#grid').addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) openProduct(b.dataset.id, b); });

/* ───────── Product drawer (native <dialog>: focus trap + Esc for free) ───────── */
const drawer = $('#drawer');
let opener = null, currentProduct = null;
function openProduct(id, from) {
  const p = PRODUCTS.find(x => x.id === id), d = divById[p.div];
  currentProduct = p; opener = from;
  drawer.style.setProperty('--c', d.color);
  $('#drMedia').innerHTML = specimen(p);
  $('#drDiv').innerHTML = `<i aria-hidden="true"></i>${esc(d.name)}`;
  $('#dr-title').textContent = p.name;
  $('#drSum').textContent = p.summary;
  $('#drSpecs').innerHTML = p.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#drUses').innerHTML = p.uses.map(u => `<li>${esc(u)}</li>`).join('');
  drawer.showModal();
  drawer.scrollTop = 0;
  $('#drClose').focus();
}
$('#drClose').addEventListener('click', () => drawer.close());
drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
drawer.addEventListener('close', () => { opener && opener.focus({ preventScroll: true }); });
$('#drEnq').addEventListener('click', (e) => {
  e.preventDefault();
  $('#prodSelect').value = currentProduct.id;
  $$('#docChecks input').forEach(i => { i.checked = ['Certificate of Analysis', 'Material Safety Data Sheet'].includes(i.value); });
  drawer.close();
  $('#contact').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  setTimeout(() => $('#enq [name=name]').focus({ preventScroll: true }), reduced ? 0 : 700);
});

/* ───────── Quality: document stack ───────── */
$('#docStack').innerHTML = DOCS.map(([t, s], i) => `<div class="doc" style="--i:${DOCS.length - 1 - i};z-index:${10 - i}">
  <h4>${esc(t)}</h4><p>${esc(s)}</p>
  <div class="rule"></div><div class="rule"></div><div class="rule s"></div><div class="rule"></div><div class="rule"></div><div class="rule s"></div>
  ${i === 0 ? '<span class="seal" aria-hidden="true">QA<br>OK</span>' : ''}</div>`).join('');
const stack = $('#docStack');
stack.addEventListener('click', () => stack.classList.toggle('is-fanned'));
$('[data-prefill-docs]').addEventListener('click', () => { $$('#docChecks input').forEach(i => { i.checked = true; }); });

/* ───────── Awards timeline ───────── */
$('#timeline').innerHTML = AWARDS.map(a => `<li class="${/Innovation/.test(a.name) ? 'is-major' : ''}"><p class="t-year">${a.year}</p><p class="t-name">${esc(a.name)}</p><p class="t-from">${esc(a.from)}</p></li>`).join('');

/* ───────── Enquiry form → composed email / WhatsApp (no backend on this build) ───────── */
const sel = $('#prodSelect');
DIVISIONS.forEach(d => {
  const g = document.createElement('optgroup'); g.label = d.name;
  PRODUCTS.filter(p => p.div === d.id).forEach(p => g.append(new Option(p.name, p.id)));
  sel.append(g);
});
$('#docChecks').innerHTML = DOCS.map(([t]) => `<label><input type="checkbox" name="docs" value="${esc(t)}">${esc(t.replace('Material Safety Data Sheet', 'MSDS').replace('Certificate of Analysis', 'CoA'))}</label>`).join('');

const form = $('#enq'), err = $('#formErr');
// single exit point for the composed email (lets QA scripts observe it without sending anything)
const openUrl = (u) => (window.__openUrl ? window.__openUrl(u) : (location.href = u));
function compose() {
  const f = new FormData(form);
  const prod = PRODUCTS.find(p => p.id === f.get('product'));
  const docs = f.getAll('docs');
  const opt = (k, label) => (f.get(k) || '').trim() ? `${label}: ${f.get(k).trim()}` : null;
  const lines = [
    opt('name', 'Name'), opt('company', 'Company'), opt('email', 'Email'), opt('phone', 'Phone'), opt('country', 'Country'),
    `Product: ${prod ? prod.name : 'Not decided'}`, docs.length ? `Documents requested: ${docs.join(', ')}` : null, '', (f.get('msg') || '').trim(),
  ].filter(x => x !== null);
  return { subject: `Enquiry: ${prod ? prod.name : 'Chaitanya products'}${f.get('company') ? ' — ' + f.get('company') : ''}`, body: lines.join('\n') };
}
function validate() {
  let first = null;
  ['name', 'email', 'msg'].forEach(n => {
    const el = form.elements[n];
    const bad = !el.value.trim() || (n === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
    el.setAttribute('aria-invalid', String(bad));
    if (bad && !first) first = el;
  });
  if (first) { err.textContent = 'Add your name, a valid email address and a few words about what you need.'; err.hidden = false; first.focus(); return false; }
  err.hidden = true; return true;
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validate()) return;
  const { subject, body } = compose();
  openUrl(`mailto:${CONTACT.emailPrimary}?cc=${CONTACT.emailAlt}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
});
$('#waBtn').addEventListener('click', (e) => {
  const f = new FormData(form);
  if (!f.get('msg') && !f.get('product')) return; // plain link to WhatsApp chat
  e.preventDefault();
  const { body } = compose();
  window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
});
form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) e.target.setAttribute('aria-invalid', 'false'); });

/* ───────── 3D story ───────── */
const gsap = window.gsap, ST = window.ScrollTrigger;
if (gsap && ST) gsap.registerPlugin(ST);

// one orchestrated load moment for the hero
if (gsap && !reduced) {
  gsap.timeline({ delay: 0.15 })
    .fromTo('.hero-title .ln', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.09 })
    .fromTo('.hero-sub, .hero-actions', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, '-=0.7')
    .fromTo('.certs', { opacity: 0 }, { opacity: 1, duration: 0.8 }, '-=0.5');
} else {
  $$('.hero-title .ln, .hero-sub, .hero-actions, .certs').forEach(el => { el.style.opacity = 1; });
}

const labels = Object.fromEntries($$('.lbl').map(l => [l.dataset.lbl, l]));
let scene = null;
try {
  const { createScene } = await import('./scene.js');
  scene = createScene($('#gl'), {
    reduced,
    onLabel: ({ vis, ion, gly, gly2 }) => {
      const show = vis > 0.02 && innerWidth > 760;
      const put = (el, [x, y], dx, dy) => { el.style.transform = `translate(${Math.round(x + dx)}px, ${Math.round(y + dy)}px)`; el.style.opacity = show ? vis : 0; };
      put(labels.ion, ion, 64, 44); put(labels.gly, gly, -labels.gly.offsetWidth - 30, -12); put(labels.gly2, gly2, 30, -12);
    },
  });
} catch (e) { console.warn('3D scene unavailable:', e); }
if (!scene) document.documentElement.classList.add('no-webgl');
const fitBand = () => { if (scene) scene.setBand(78, $('.hero-copy').offsetTop - 12); };
fitBand(); addEventListener('resize', fitBand); document.fonts && document.fonts.ready.then(fitBand);

if (scene) {
  const story = $('#story');
  const update = () => {
    const r = story.getBoundingClientRect();
    const total = r.height - innerHeight;
    const t = Math.min(1, Math.max(0, -r.top / total));
    scene.setProgress(t * (scene.states - 1));
    scene.setVisible(r.bottom > 0);
  };
  if (ST) ST.create({ trigger: story, start: 'top top', end: 'bottom bottom', onUpdate: update, onRefresh: update });
  addEventListener('scroll', update, { passive: true });
  update();
}
