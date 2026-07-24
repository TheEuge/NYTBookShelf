import { initializeApp } from './modules/app/init.js';

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
} else {
	initializeApp();
}