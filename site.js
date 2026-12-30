{
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], C = window.SITE || {}, wa = (C.whatsapp || '').replace(/\D/g, '');
let ar = false, still = matchMedia('(prefers-reduced-motion:reduce)').matches, show = null, first = true; const l = (en, a) => ar ? a : en;
const en = new Map(); $$('[data-ar]').forEach(e => en.set(e, e.textContent));

function language() {
  const h = document.documentElement; h.lang = ar ? 'ar' : 'en'; h.dir = ar ? 'rtl' : 'ltr';
  en.forEach((t, e) => { e.textContent = ar ? e.dataset.ar : t; });
  $$('.lang').forEach(b => { b.textContent = ar ? 'English' : 'العربية'; b.lang = ar ? 'en' : 'ar'; });
  $$('.err').forEach(e => { e.textContent = ''; }); $$('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid')); $('#sent').textContent = '';
  $$('[data-wa]').forEach(a => { a.hidden = !wa; if (wa) a.href = link(l('Hello, I would like to discuss AI, CRM or automation for my business.', 'مرحبًا، أود مناقشة الذكاء الاصطناعي أو إدارة العملاء أو الأتمتة لشركتي.')); });
  motion(); show?.lang(ar); stills();
}
const link = m => `https://wa.me/${wa}?text=${encodeURIComponent(m)}`;
const motion = () => { $('#motion').textContent = still ? l('Play 3D motion', 'تشغيل الحركة') : l('Pause 3D motion', 'إيقاف الحركة'); };
if (C.email) { const m = $('[data-mail]'); m.hidden = false; m.href = 'mailto:' + C.email; m.textContent = C.email; }
if (wa) $('[data-tel]').textContent = '+' + wa.replace(/^968(\d{4})(\d{4})$/, '968 $1 $2');
$$('[data-u]').forEach(a => { const u = C[a.dataset.u]; if (u) { a.href = u; a.hidden = false; } });

/* 3D. Each model starts as a still picture (img/). The live 3D loads on the first touch, scroll, key or mouse move.
   Devices without a graphics card keep the pictures. The pictures are in the maroon theme; other themes load the 3D at once. */
let fixed = 0, industry = 'retail', asked = false; const maroon = THEME === THEMES.maroon;
function stills() {
  if (!maroon) return $$('.v img').forEach(i => i.remove());
  $$('.v:not(.live) img').forEach(i => { const k = i.parentNode.dataset.v, s = `img/${k}${k === 'mess' && fixed ? '-fixed' : k === 'industry' && industry !== 'retail' ? '-' + industry : ''}-${ar ? 'ar' : 'en'}.webp`; if (i.getAttribute('src') !== s) i.src = s; });
}
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const wake = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];
// true when 3D would be drawn by the processor instead of a graphics card, which freezes the page
function noGpu() {
  const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return true;
  const x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n);
}
function load3d() {
  if (asked) return; asked = true; wake.forEach(e => removeEventListener(e, load3d));
  if (maroon && noGpu()) return;
  // the screens inside the 3D models use the site font, so wait for it briefly
  const fonts = Promise.race([Promise.all(['400', '600'].flatMap(w => [document.fonts.load(`${w} 20px Alexandria`, 'Aa'), document.fonts.load(`${w} 20px Alexandria`, 'عر')])), new Promise(r => setTimeout(r, 1800))]).catch(() => {});
  script('three.min.js').then(() => script('scene.js')).then(() => fonts).then(start).catch(e => console.warn('3D is off:', e));
}
// a model built after the visitor has already used its buttons catches up here
const ready = (k, api) => { if (k === 'mess' && fixed) api.mess(1); if (k === 'industry' && industry !== 'retail') api.industry(industry); };
let last = 0, idle = 0;
function tick(now) { requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; show.draw(dt, still); if (idle++ % 25 === 0) show.warm(); }
function start() { try { show = show3d($('#gl'), $$('.v'), ready); show.lang(ar); requestAnimationFrame(tick); } catch (e) { console.warn('3D is off:', e); $('#gl').hidden = true; } }
let timer = 0; const setMess = v => { fixed = v; stills(); show?.api.mess?.(v); $$('.sw button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === v)); $('#before').classList.toggle('fixed', !!v); };
const io = new IntersectionObserver(es => { if (es[0].isIntersecting && !timer) timer = setTimeout(() => setMess(1), 3200); }, { threshold: .55 }); io.observe($('#before'));

/* interaction */
$$('.sw button').forEach(b => { b.onclick = () => { clearTimeout(timer); timer = 1; setMess(+b.dataset.m); }; });
const tabs = $$('#tabs button'), pick = i => { tabs.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; $('#ind-' + b.dataset.k).hidden = i !== j; }); industry = tabs[i].dataset.k; stills(); show?.api.industry?.(industry); $('#f-industry').selectedIndex = i; };
tabs.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = e => { const d = { ArrowRight: ar ? -1 : 1, ArrowLeft: ar ? 1 : -1, ArrowDown: 2, ArrowUp: -2 }[e.key]; if (d) { e.preventDefault(); const j = (i + d + 6) % 6; pick(j); tabs[j].focus(); } }; });
$$('#steps button').forEach(b => { const on = () => show?.api.step?.(+b.dataset.s); b.onpointerenter = b.onfocus = b.onclick = on; b.onpointerleave = b.onblur = () => show?.api.step?.(-1); });
$$('[data-pick]').forEach(a => a.addEventListener('click', () => { $('#f-service').selectedIndex = +a.dataset.pick; }));
$$('.lang').forEach(b => { b.onclick = () => { ar = !ar; try { localStorage.setItem('am-lang', ar ? 'ar' : 'en'); } catch (e) {} language(); }; });
const menu = o => { $('#nav').classList.toggle('open', o); $('#burger').setAttribute('aria-expanded', o); };
$('#burger').onclick = () => menu(!$('#nav').classList.contains('open')); $('#nav').onclick = () => menu(false); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
$('#motion').onclick = () => { still = !still; motion(); };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') show?.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });

/* form: your endpoint if set, otherwise WhatsApp with the enquiry written out */
$('#form').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, q = f.elements, bad = [], out = $('#sent'); out.textContent = '';
  const need = (n, ok, m) => { $('#e-' + n).textContent = ok ? '' : m; if (ok) q[n].removeAttribute('aria-invalid'); else { q[n].setAttribute('aria-invalid', true); bad.push(q[n]); } };
  need('name', q.name.value.trim(), l('Enter your name', 'أدخل اسمك')); need('phone', q.phone.value.replace(/\D/g, '').length >= 7, l('Enter a phone number with at least 7 digits', 'أدخل رقم هاتف من 7 أرقام على الأقل'));
  need('email', !q.email.value.trim() || /^\S+@\S+\.\S+$/.test(q.email.value.trim()), l('Enter an email like name@company.com, or leave it empty', 'أدخل بريدًا مثل name@company.com أو اتركه فارغًا')); need('privacy', q.privacy.checked, l('Tick the box to continue', 'ضع علامة في المربع للمتابعة'));
  if (bad[0]) return bad[0].focus();
  if (C.formEndpoint) {
    const b = f.querySelector('[type=submit]'); b.disabled = true; out.textContent = l('Sending your enquiry…', 'جارٍ إرسال استفسارك…');
    try { const r = await fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(f)), language: ar ? 'ar' : 'en' }) }); if (!r.ok) throw 0; f.reset(); out.textContent = l('Enquiry sent. We will call or message you.', 'تم إرسال استفسارك. سنتصل بك أو نراسلك.'); }
    catch (x) { out.textContent = l('The enquiry was not sent. Check your connection and send it again.', 'لم يُرسل الاستفسار. تحقق من الاتصال ثم أعد الإرسال.'); } b.disabled = false; return;
  }
  if (wa) {
    const o = s => s.options[s.selectedIndex].textContent, m = [l('New enquiry from the website', 'استفسار جديد من الموقع'), `${l('Name', 'الاسم')}: ${q.name.value.trim()}`, `${l('Phone', 'الهاتف')}: ${q.dial.value} ${q.phone.value.trim()}`, q.email.value && `${l('Email', 'البريد')}: ${q.email.value.trim()}`, q.company.value && `${l('Company', 'الشركة')}: ${q.company.value.trim()}`, `${l('Industry', 'القطاع')}: ${o(q.industry)}`, `${l('Needs', 'الحاجة')}: ${o(q.service)}`, q.brief.value.trim()].filter(Boolean).join('\n');
    const a = document.createElement('a'); a.href = link(m); a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn blue'; a.textContent = l('Open WhatsApp to send', 'افتح واتساب للإرسال'); out.textContent = l('Your enquiry is written. Press send in WhatsApp to finish. ', 'استفسارك جاهز. اضغط إرسال في واتساب للإكمال. '); out.append(a); a.click(); return;
  }
  out.textContent = l('Preview: your details are correct, but nothing was sent. The website is not connected to WhatsApp yet.', 'معاينة: بياناتك صحيحة، لكن لم يُرسل شيء. لم يُربط الموقع بواتساب بعد.');
});

/* preview only: colour swatches, shown when config.js has preview: true */
if (C.preview) {
  const p = document.createElement('div'); p.id = 'pal'; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'Colour theme'); const name = document.createElement('span');
  const mark = () => { p.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', THEMES[b.dataset.t] === THEME)); name.textContent = THEME.name; };
  Object.entries(THEMES).forEach(([k, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = k; b.title = t.name; b.setAttribute('aria-label', t.name); b.style.background = `linear-gradient(135deg,${t.main} 58%,${t.accent} 58%)`; b.onclick = () => { setTheme(k); load3d(); show?.theme(THEME); try { localStorage.setItem('am-theme', k); } catch (e) {} mark(); }; p.append(b); });
  p.append(name); mark(); document.body.append(p);
}

try { ar = localStorage.getItem('am-lang') === 'ar'; } catch (e) {}
language(); pick(0); if (still) setMess(1);
if (maroon) wake.forEach(e => addEventListener(e, load3d, { passive: true })); else load3d();
}
