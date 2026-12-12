// Podlasie w Kamienicy - makieta strony (moduły ES, bez zależności)

import { initChapters } from './dzialy.js';
import { initDepth, initGalleryAssembly, initReveal, initWords } from './efekty.js';
import { initWall } from './filtry.js';
import { initForm } from './formularz.js';
import { initToday } from './godziny.js';
import { initTabs } from './karta.js';
import { initLightbox } from './lightbox.js';
import { initLoader } from './loader.js';
import { initDrawer, initHeader, initMobileBar } from './nawigacja.js';
import { initTransition } from './przejscie.js';
import { initFilms, initLamp, initRail, initScenes } from './sceny.js';
import { initOwls } from './sowa.js';
import { initTitles } from './tytuly.js';

document.documentElement.classList.add('js');

initLoader();
initTransition();
initToday();
initHeader();
initDrawer();
initTabs();
initWall();
initLightbox();
initForm();
initMobileBar();
initWords();
initReveal();
initTitles();
initDepth();
initGalleryAssembly();
initRail();
initScenes();
initFilms();
initLamp();
initChapters();
initOwls();
