// ===== Config =====
const CONTACT_EMAIL = "matheus.lima22684@gmail.com";
const WHATSAPP_NUMBER = "5531990772324";

const root = document.documentElement;
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// localStorage pode falhar (modo privado, bloqueio): sempre protegido
const store = {
  get(k){ try{ return localStorage.getItem(k); }catch{ return null; } },
  set(k, v){ try{ localStorage.setItem(k, v); }catch{} }
};

// ===== Tema claro/escuro =====
const themeBtn = $('#themeToggle');
const themeMeta = $('meta[name="theme-color"]');
function applyTheme(theme){
  root.setAttribute('data-theme', theme);
  themeBtn?.setAttribute('aria-pressed', String(theme === 'light'));
  themeMeta?.setAttribute('content', theme === 'light' ? '#eaf2ff' : '#071027');
}
const savedTheme = store.get('theme');
// padrão: escuro (identidade do site); só muda se o visitante já tiver escolhido
applyTheme(savedTheme === 'light' ? 'light' : 'dark');
themeBtn?.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  store.set('theme', next);
});

// ===== Menu mobile =====
const burger = $('#burger');
const menu = $('#menu');
const desktopMQ = window.matchMedia('(min-width: 1000px)');

function setMenu(open){
  if(!menu || !burger) return;
  menu.classList.toggle('open', open);
  document.body.classList.toggle('menu-lock', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
burger?.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu?.addEventListener('click', e => { if(e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && menu?.classList.contains('open')){ setMenu(false); burger.focus(); }
});
desktopMQ.addEventListener('change', e => { if(e.matches) setMenu(false); });

// Fecha o menu mobile e deixa o foco sair dele quando fechado
if(menu){
  const syncInert = () => {
    const hidden = !desktopMQ.matches && !menu.classList.contains('open');
    menu.toggleAttribute('inert', hidden);
  };
  new MutationObserver(syncInert).observe(menu, { attributes:true, attributeFilter:['class'] });
  desktopMQ.addEventListener('change', syncInert);
  syncInert();
}

// ===== Link ativo no menu conforme a rolagem =====
const navLinks = $$('.navlink');
const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
if('IntersectionObserver' in window && sections.length){
  const spy = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if(!isIntersecting) return;
      navLinks.forEach(a => {
        const on = a.getAttribute('href') === '#' + target.id;
        a.classList.toggle('active', on);
        if(on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));
}

// ===== Glow do mouse (só com mouse de verdade) =====
const glow = $('#mouseGlow');
if(glow && finePointer && !reduceMotion){
  let raf;
  window.addEventListener('pointermove', e => {
    glow.style.opacity = '.1';
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      glow.style.transform = `translate(${e.clientX - 110}px, ${e.clientY - 110}px)`;
    });
  }, { passive:true });
}

// ===== Typewriter =====
const typingEl = $('#typing');
const roles = [
  'Desenvolvimento web (HTML, CSS e JavaScript)',
  'Python e lógica de programação',
  'Análise de dados com Power BI',
  'Agentes de IA'
];
if(typingEl && !reduceMotion){
  let r = 0, k = 0, deleting = false;
  const tick = () => {
    const txt = roles[r % roles.length];
    k += deleting ? -1 : 1;
    typingEl.textContent = txt.slice(0, k);
    let delay = deleting ? 22 : 45;
    if(!deleting && k === txt.length){ deleting = true; delay = 1600; }
    else if(deleting && k === 0){ deleting = false; r++; delay = 350; }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 2200); // deixa o primeiro texto visível ao carregar
}

// ===== Revelar seções ao rolar =====
const revealEls = $$('[data-reveal]');
if('IntersectionObserver' in window && !reduceMotion){
  const io = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if(isIntersecting){ target.classList.add('in'); io.unobserve(target); }
    });
  }, { threshold: .08 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
}

// ===== Inclinação 3D (apenas mouse) =====
function addTilt(el){
  const max = parseFloat(el.dataset.tilt) || 6;
  let raf;
  el.addEventListener('pointermove', e => {
    if(e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - .5;
    const py = (e.clientY - r.top) / r.height - .5;
    el.classList.add('is-tilting');
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
    });
  });
  el.addEventListener('pointerleave', () => {
    cancelAnimationFrame(raf);
    el.classList.remove('is-tilting');
    el.style.transform = '';
  });
}
if(finePointer && !reduceMotion) $$('.tilt').forEach(addTilt);

// ===== Ripple =====
$$('.ripple').forEach(btn => {
  btn.addEventListener('click', function(e){
    if(reduceMotion) return;
    const rect = this.getBoundingClientRect();
    const d = Math.max(rect.width, rect.height);
    const ink = document.createElement('span');
    ink.className = 'ripple-ink';
    ink.style.width = ink.style.height = d + 'px';
    // teclado dispara click com coordenadas 0: centraliza nesse caso
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    ink.style.left = (x - d / 2) + 'px';
    ink.style.top = (y - d / 2) + 'px';
    this.appendChild(ink);
    setTimeout(() => ink.remove(), 650);
  });
});

// ===== Formulário =====
const form = $('#contactForm');
const fNome = $('#nome'), fTel = $('#telefone'), fEmail = $('#email'), fMsg = $('#mensagem');
const count = $('#count');
const statusEl = $('#formStatus');

// máscara de telefone: (31) 99999-9999 ou (31) 9999-9999
fTel?.addEventListener('input', () => {
  const v = fTel.value.replace(/\D/g, '').slice(0, 11);
  if(v.length > 10)      fTel.value = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  else if(v.length > 6)  fTel.value = `(${v.slice(0,2)}) ${v.slice(2,6)}-${v.slice(6)}`;
  else if(v.length > 2)  fTel.value = `(${v.slice(0,2)}) ${v.slice(2)}`;
  else if(v.length > 0)  fTel.value = `(${v}`;
  else fTel.value = '';
});
fMsg?.addEventListener('input', () => { count.textContent = fMsg.value.length; });

const rules = {
  nome:     el => el.value.trim().length >= 2,
  telefone: el => { const n = el.value.replace(/\D/g, ''); return n.length === 10 || n.length === 11; },
  email:    el => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()),
  mensagem: el => el.value.trim().length >= 10
};
function validateField(el){
  const ok = rules[el.name](el);
  el.setAttribute('aria-invalid', String(!ok));
  $('#err-' + el.name)?.classList.toggle('show', !ok);
  return ok;
}
[fNome, fTel, fEmail, fMsg].forEach(el => {
  el?.addEventListener('blur', () => { if(el.value) validateField(el); });
  el?.addEventListener('input', () => { if(el.getAttribute('aria-invalid') === 'true') validateField(el); });
});

function setStatus(msg, kind){
  statusEl.textContent = msg;
  statusEl.className = 'form-status full' + (kind ? ' ' + kind : '');
}

form?.addEventListener('submit', e => {
  e.preventDefault();
  const fields = [fNome, fTel, fEmail, fMsg];
  const results = fields.map(validateField);
  if(results.includes(false)){
    fields[results.indexOf(false)].focus();
    setStatus('Confira os campos destacados e tente de novo.', 'err');
    return;
  }

  const canal = e.submitter?.value || 'email';
  const nome = fNome.value.trim();
  const texto = fMsg.value.trim();
  const assinatura = `${nome}\n${fTel.value}\n${fEmail.value.trim()}`;

  if(canal === 'whatsapp'){
    const msg = `Olá, Matheus! Vi seu portfólio.\n\n${texto}\n\n— ${assinatura}`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    // link temporário: abre em nova aba sem ser bloqueado como pop-up
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setStatus('Abrindo o WhatsApp com sua mensagem pronta.', 'ok');
  } else {
    const assunto = `Contato pelo portfólio — ${nome}`;
    const corpo = `${texto}\n\n—\n${assinatura}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
    setStatus(`Abrindo seu app de e-mail. Se nada abrir, escreva para ${CONTACT_EMAIL}.`, 'ok');
  }
});

// ===== Copiar e-mail =====
const copyBtn = $('#copyEmail');
copyBtn?.addEventListener('click', async () => {
  try{
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    copyBtn.textContent = 'Copiado!';
  }catch{
    // fallback para navegadores sem Clipboard API
    const t = document.createElement('textarea');
    t.value = CONTACT_EMAIL; t.setAttribute('readonly', '');
    t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    let ok = false;
    try{ ok = document.execCommand('copy'); }catch{}
    t.remove();
    copyBtn.textContent = ok ? 'Copiado!' : 'Copie manualmente';
  }
  setTimeout(() => { copyBtn.textContent = 'Copiar'; }, 2000);
});

// ===== Ano no rodapé =====
const yearEl = $('#year');
if(yearEl) yearEl.textContent = new Date().getFullYear();
