// Godziny otwarcia: 0 = niedziela ... 6 = sobota, [otwarcie, zamknięcie] w minutach
export const OPENING_HOURS = {
  0: [8 * 60, 21 * 60],
  1: [7 * 60, 21 * 60],
  2: [7 * 60, 21 * 60],
  3: [7 * 60, 21 * 60],
  4: [7 * 60, 21 * 60],
  5: [7 * 60, 22 * 60],
  6: [8 * 60, 22 * 60],
};

export const formatTime = (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

/** Aktualny dzień tygodnia i minuta w strefie Europe/Warsaw. */
function warsawNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Warsaw',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value ?? '';
  const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { day: days[get('weekday')] ?? 0, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export function initToday() {
  const { day, minutes } = warsawNow();
  const [open, close] = OPENING_HOURS[day];
  const range = `${formatTime(open)}-${formatTime(close)}`;
  const label = minutes >= open && minutes < close ? `otwarte, ${range.replace('-', '\u2060-\u2060')}` : range;
  document.querySelectorAll('[data-today]').forEach((el) => { el.textContent = label; });
  document.querySelectorAll('[data-hours] [data-days]').forEach((row) => {
    const days = row.dataset.days.split(',').map(Number);
    row.classList.toggle('is-today', days.includes(day));
  });
}
