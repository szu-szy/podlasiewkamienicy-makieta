// Wspólna pętla: jeden requestAnimationFrame na całą stronę, liczy tylko po zmianie scrolla lub okna

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (from, to, t) => from + (to - from) * t;
/** Postęp w przedziale [from, to], przycięty do 0-1. */
export const span = (value, from, to) => clamp((value - from) / (to - from));
export const smooth = (t) => t * t * (3 - 2 * t);

const tasks = new Set();
let queued = false;

function run() {
  queued = false;
  let again = false;
  tasks.forEach((task) => { if (task() === true) again = true; });
  if (again) schedule();
}

export function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(run);
}

/** Zadanie zwraca true, gdy chce kolejnej klatki (wygładzanie jeszcze trwa). */
export function onFrame(task) {
  tasks.add(task);
  schedule();
}

window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);

/** Postęp przypiętej sekcji: 0 przy przypięciu, 1 przy puszczeniu. */
export function pinProgress(section) {
  const rect = section.getBoundingClientRect();
  return clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
}
