import jQuery from 'jquery';

window.jQuery = jQuery;
window.$ = jQuery;

globalThis.jQuery = jQuery;
globalThis.$ = jQuery;

window.bootstrap = {
  Dropdown: {
    getOrCreateInstance() {
      return {
        show() {},
        hide() {},
      };
    },
  },
  Modal: {
    getOrCreateInstance() {
      return {
        show() {},
      };
    },
  },
};
