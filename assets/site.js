const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
const mobile = matchMedia('(max-width: 940px)');

function setMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

const form = document.querySelector('#oferta');
if (form) {
  const values = form.elements;
  const phone = values.phone;
  const phoneError = form.querySelector('#phone-error');
  const photos = values.photos;
  const photoList = form.querySelector('.selected-photos');
  const selectedPhotos = new Map();

  const selected = new URLSearchParams(location.search).get('usluga');
  if (Array.from(values.service.options).some((option) => option.value === selected)) {
    values.service.value = selected;
  }

  function normalizedPhone() {
    return phone.value.trim().replace(/[\s().-]/g, '').replace(/^00/, '+');
  }

  function checkPhone(showError) {
    const number = normalizedPhone();
    const valid = number.startsWith('+359')
      ? /^\+359[1-9]\d{7,8}$/.test(number)
      : /^(?:0[1-9]\d{7,8}|\+[1-9]\d{7,14})$/.test(number);
    const error = phone.value.trim() && !valid
      ? 'Въведи валиден номер, например 0881234567 или +359881234567.'
      : '';
    phone.setCustomValidity(error);
    phoneError.textContent = error;
    phoneError.hidden = !showError || !error;
    phone.setAttribute('aria-invalid', String(Boolean(showError && error)));
  }

  phone.addEventListener('input', () => checkPhone(!phoneError.hidden));
  phone.addEventListener('blur', () => checkPhone(true));
  phone.addEventListener('invalid', () => checkPhone(true));

  photos.addEventListener('change', () => {
    for (const file of photos.files) {
      const key = JSON.stringify([file.name, file.size, file.lastModified]);
      if (selectedPhotos.has(key)) continue;
      const item = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = file.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Премахни';
      remove.setAttribute('aria-label', 'Премахни ' + file.name);
      remove.addEventListener('click', () => {
        selectedPhotos.delete(key);
        item.remove();
        photoList.hidden = selectedPhotos.size === 0;
        photos.focus();
      });
      item.append(name, remove);
      photoList.append(item);
      selectedPhotos.set(key, file);
    }
    photoList.hidden = selectedPhotos.size === 0;
    photos.value = '';
  });

  form.addEventListener('submit', (event) => event.preventDefault());
}

const viber = document.querySelector('#viber');
if (viber) {
  const message = viber.querySelector('#viber-template');
  const copy = viber.querySelector('#copy-viber-message');
  const status = viber.querySelector('[role="status"]');
  message.addEventListener('input', () => {
    copy.disabled = message.value.trim() === '';
    status.hidden = true;
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = 'Съобщението е копирано. Отвори Viber и го постави в чата.';
    } catch {
      message.focus();
      message.select();
      status.textContent = 'Маркирахме текста. Копирай го и го постави във Viber.';
    }
    status.hidden = false;
  });
}

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
if (motion.matches && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
  const reveals = new IntersectionObserver((entries, observer) => {
    let stagger = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) continue;
      entry.target.animate(
        [{ opacity: 0.55, transform: 'translateY(15px)' }, { opacity: 1, transform: 'none' }],
        { duration: 430, delay: Math.min(stagger, 160), fill: 'backwards', easing: 'cubic-bezier(.2,.7,.25,1)' }
      );
      stagger += 54;
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
  document.querySelectorAll(
    '.service-tile, .service-row h2, .service-details > div, .price-card, .story-text > div, ' +
    '.example-photo, .photo-wall figure, .steps-list li, .detail-scope .room-list > div, .closing-inner'
  ).forEach((section) => reveals.observe(section));
}
