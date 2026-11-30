// رقم واتساب الأتيليه (بالصيغة الدولية بدون + أو أصفار)
const WA_NUMBER = '213665520186';
const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

document.documentElement.classList.add('js');

// روابط واتساب الجاهزة: كل عنصر فيه data-wa يفتح محادثة برسالته
document.querySelectorAll('[data-wa]').forEach((el) => {
  el.href = waLink('مرحباً مفروشات السعادة، ' + el.dataset.wa);
  el.target = '_blank';
  el.rel = 'noopener';
});

// القعدات: الضغط على اللون يبدّل الصورة، وزر الطلب يرسل القعدة واللون على واتساب
document.querySelectorAll('.seat-card').forEach((card) => {
  const imgs = card.querySelectorAll('.seat-media img');
  const label = card.querySelector('.seat-color b');
  const order = card.querySelector('.seat-order');
  const buttons = card.querySelectorAll('.swatches button');
  const setOrder = (color) => {
    order.href = waLink(`مرحباً مفروشات السعادة، أرغب في طلب «${card.dataset.model}» باللون: ${color}.`);
    order.target = '_blank';
    order.rel = 'noopener';
  };
  buttons.forEach((btn) => btn.addEventListener('click', () => {
    const i = Number(btn.dataset.i);
    imgs.forEach((img, k) => img.classList.toggle('on', k === i));
    buttons.forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
    label.textContent = btn.dataset.name;
    setOrder(btn.dataset.name);
  }));
  setOrder(buttons[0].dataset.name);
});

// القائمة في الجوال
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
});
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}));

// خط تحت الرأس عند النزول
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// ظهور تدريجي للعناصر
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  revealEls.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
} else {
  revealEls.forEach((el) => el.classList.add('in'));
}

// إخفاء زر واتساب الثابت لما يكون نموذج الطلب ظاهر
const sticky = document.querySelector('.sticky-cta');
const consult = document.getElementById('order');
if (sticky && consult && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => sticky.classList.toggle('hide', e.isIntersecting), { threshold: 0.15 })
    .observe(consult);
}

// نموذج الاستشارة: يجهّز رسالة ويفتح واتساب
const form = document.getElementById('consultForm');
const note = document.getElementById('formNote');
form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const data = new FormData(form);
  const name = (data.get('name') || '').trim();
  const city = (data.get('city') || '').trim();

  form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
  const missing = [];
  if (!name) missing.push(form.elements.name);
  if (!city) missing.push(form.elements.city);
  if (missing.length) {
    missing.forEach((el) => el.classList.add('invalid'));
    missing[0].focus();
    note.textContent = 'اكتب اسمك ومدينتك حتى نعرف كيف نخدمك.';
    note.classList.add('error');
    return;
  }
  note.classList.remove('error');
  note.textContent = 'تُرسَل بياناتك مباشرة إلى واتساب المحل، ولا نحفظها في أي مكان.';

  const lines = [
    'مرحباً مفروشات السعادة، أرغب في الطلب.',
    `الاسم: ${name}`,
    `المدينة: ${city}`,
    `الطلب: ${data.get('need')}`,
    `موعد الاستلام: ${data.get('when')}`,
  ];
  const notes = (data.get('notes') || '').trim();
  if (notes) lines.push(`عن المكان: ${notes}`);
  window.open(waLink(lines.join('\n')), '_blank', 'noopener');
});

document.getElementById('year').textContent = new Date().getFullYear();
