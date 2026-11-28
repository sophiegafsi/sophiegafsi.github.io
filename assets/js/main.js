/**
 * PROJECT POSSIBILITIES — client entry point.
 * Progressive enhancement only: every feature below is optional and isolated,
 * so a failure in one module never hides content or breaks the others.
 */
import { initIntro } from './modules/intro.js';
import { initHeader } from './modules/header.js';
import { initMenu } from './modules/menu.js';
import { initLanguage } from './modules/language.js';
import { initScrollSpy } from './modules/scroll-spy.js';
import { initParallax } from './modules/parallax.js';
import { initReveal } from './modules/reveal.js';
import { initGallery } from './modules/gallery.js';
import { initDepth } from './modules/depth.js';
import { initUniverse } from './modules/universe.js';
import { initContact } from './modules/contact.js';
import { initMindset } from './modules/mindset.js';

const modules = {
    intro: initIntro,
    header: initHeader,
    menu: initMenu,
    language: initLanguage,
    scrollSpy: initScrollSpy,
    parallax: initParallax,
    reveal: initReveal,
    gallery: initGallery,
    depth: initDepth,
    universe: initUniverse,
    contact: initContact,
    mindset: initMindset,
};

for (const [name, init] of Object.entries(modules)) {
    try {
        init();
    } catch (error) {
        console.error(`[possibilities] "${name}" failed to initialise`, error);
    }
}
