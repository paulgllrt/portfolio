import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Aucun test ne doit dépendre de WebGL : MapLibre est remplacé par des bouchons.
vi.mock('maplibre-gl', () => {
  class Evented {
    on = vi.fn(() => this);
    once = vi.fn(() => this);
    off = vi.fn(() => this);
  }
  class Map extends Evented {
    addControl = vi.fn();
    remove = vi.fn();
    getCanvas = vi.fn(() => document.createElement('canvas'));
    touchZoomRotate = { disableRotation: vi.fn() };
    keyboard = { disableRotation: vi.fn() };
  }
  class Control {
    onAdd = vi.fn(() => document.createElement('div'));
    onRemove = vi.fn();
  }
  const maplibregl = {
    Map,
    NavigationControl: Control,
    ScaleControl: Control,
    addProtocol: vi.fn(),
  };
  return { default: maplibregl, ...maplibregl };
});

afterEach(() => {
  cleanup();
});

// API navigateur absentes de jsdom (sans objet pour les tests en environnement node).
if (typeof window !== 'undefined') installerPolyfills();

function installerPolyfills() {
  window.matchMedia ??= (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;

  window.scrollTo = () => undefined;

  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  // <dialog> : jsdom ne gère ni showModal() ni close().
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}
