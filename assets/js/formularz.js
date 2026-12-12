import { OPENING_HOURS, formatTime } from './godziny.js';

// Komunikaty jak w Contact Form 7 (wersja polska)
const MESSAGES = {
  required: 'Pole jest wymagane.',
  email: 'Wprowadzony adres e-mail jest nieprawidłowy.',
  tel: 'Wprowadzony numer telefonu jest nieprawidłowy.',
  datePast: 'Data jest wcześniejsza niż najwcześniejsza dozwolona.',
  number: 'Liczba osób jest nieprawidłowa.',
  consent: 'Musisz zaakceptować warunki przed wysłaniem wiadomości.',
  summary: 'Jedno lub więcej pól zawiera błędne dane. Sprawdź je i spróbuj ponownie.',
  sent: 'Dziękujemy za wiadomość. Została ona wysłana.',
};

const todayIso = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

function validateField(field, form) {
  const value = field.type === 'checkbox' ? field.checked : field.value.trim();
  if (field.required && !value) return field.type === 'checkbox' ? MESSAGES.consent : MESSAGES.required;
  if (!value) return '';
  switch (field.name) {
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? '' : MESSAGES.email;
    case 'telefon':
      return /^(\+?48)?\d{9}$/.test(value.replace(/[\s()-]/g, '')) ? '' : MESSAGES.tel;
    case 'data':
      return value < todayIso() ? MESSAGES.datePast : '';
    case 'osoby': {
      const count = Number(value);
      return Number.isInteger(count) && count >= 1 && count <= 200 ? '' : MESSAGES.number;
    }
    case 'godzina': {
      const dateValue = form.elements.data.value;
      if (!dateValue) return '';
      const [h, m] = value.split(':').map(Number);
      const [open, close] = OPENING_HOURS[new Date(`${dateValue}T12:00:00`).getDay()];
      const minutes = h * 60 + m;
      return minutes >= open && minutes <= close - 60
        ? ''
        : `Wybierz godzinę w czasie otwarcia: ${formatTime(open)}-${formatTime(close - 60)}.`;
    }
    default:
      return '';
  }
}

function setError(field, message) {
  const error = document.getElementById(`${field.id}-err`);
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (!error) return;
  error.textContent = message;
  error.hidden = !message;
}

export function initForm() {
  const form = document.querySelector('[data-form]');
  if (!form) return;
  const alertBox = form.querySelector('[data-form-alert]');
  const fields = [...form.querySelectorAll('input[required], textarea[required]')];
  const startedAt = Date.now();
  const submitBtn = form.querySelector('[type="submit"]');
  let pressingSubmit = false;
  submitBtn.addEventListener('pointerdown', () => { pressingSubmit = true; });
  window.addEventListener('pointerup', () => { setTimeout(() => { pressingSubmit = false; }, 0); });
  form.elements.data.min = todayIso();

  fields.forEach((field) => {
    const check = () => setError(field, validateField(field, form));
    // Przy przejściu prosto na „Wyślij” nie pokazujemy błędu na blur: komunikat przesunąłby przycisk
    // między mousedown a mouseup i kliknięcie by przepadło. Walidację robi wtedy submit.
    field.addEventListener('blur', (event) => {
      if (pressingSubmit || event.relatedTarget === submitBtn) return;
      if (field.value || field.type === 'checkbox') check();
    });
    field.addEventListener('input', () => { if (field.getAttribute('aria-invalid') === 'true') check(); });
    field.addEventListener('change', () => { if (field.getAttribute('aria-invalid') === 'true') check(); });
  });

  // Przyciski „Zarezerwuj” / „Zapytaj o wolne terminy” ustawiają rodzaj zapytania
  const wanted = new URLSearchParams(window.location.search).get('rodzaj') ?? (document.body.classList.contains('page--przyjecia') ? 'przyjecie' : '');
  const preset = [...form.elements.rodzaj].find((radio) => radio.value === wanted);
  if (preset) preset.checked = true;
  document.querySelectorAll('[data-reserve]').forEach((link) => link.addEventListener('click', () => {
    const radio = form.querySelector(`input[name="rodzaj"][value="${link.dataset.reserve}"]`);
    if (radio) radio.checked = true;
  }));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;
    fields.forEach((field) => {
      const message = validateField(field, form);
      setError(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      alertBox.className = 'form__alert';
      alertBox.textContent = MESSAGES.summary;
      alertBox.hidden = false;
      firstInvalid.focus();
      return;
    }

    // Antyspam po stronie serwera w motywie: honeypot + próg czasu + reCAPTCHA v3. Tu tylko podgląd.
    const isBot = form.elements.www.value !== '' || Date.now() - startedAt < 3000;
    alertBox.hidden = false;
    alertBox.className = 'form__alert is-success';
    alertBox.textContent = isBot ? MESSAGES.summary : MESSAGES.sent;
    alertBox.focus();
    if (!isBot) {
      form.reset();
      fields.forEach((field) => field.removeAttribute('aria-invalid'));
    }
  });
}
