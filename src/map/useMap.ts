import { useEffect, useState, type RefObject } from 'react';
import maplibregl, { type LngLatBoundsLike, type Map as MaplibreMap } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './map.css';
import {
  buildBasemapStyle,
  isBasemapFailure,
  preferredBasemap,
  registerPmtilesProtocol,
  transformRequest,
  type BasemapKind,
} from './basemap';
import { readPalette } from './colors';

export interface UseMapOptions {
  /** Emprise initiale [ouest, sud, est, nord] ; sinon `center` et `zoom`. */
  bounds?: LngLatBoundsLike;
  center?: [number, number];
  zoom?: number;
  /** Nom accessible du canevas de la carte. */
  label: string;
  padding?: number;
  /** Faux : carte figée (ni geste, ni clavier, ni contrôles de zoom). */
  interactive?: boolean;
}

export interface UseMapResult {
  /** Instance prête (événement `load` reçu), sinon null. */
  map: MaplibreMap | null;
  /** Incrémenté à chaque (re)chargement du style : les couches du site sont alors à rajouter. */
  styleRevision: number;
}

const LOCALE = {
  'AttributionControl.ToggleAttribution': 'Afficher ou masquer les crédits',
  'AttributionControl.MapFeedback': 'Signaler une erreur sur la carte',
  'NavigationControl.ZoomIn': 'Zoom avant',
  'NavigationControl.ZoomOut': 'Zoom arrière',
  'NavigationControl.ResetBearing': 'Réorienter vers le nord',
  'ScaleControl.Meters': 'm',
  'ScaleControl.Kilometers': 'km',
  'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + molette pour zoomer sur la carte',
  'CooperativeGesturesHandler.MacHelpText': '⌘ + molette pour zoomer sur la carte',
  'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
};

/**
 * Crée une carte MapLibre dans `containerRef` et la détruit au démontage.
 * `options` doit être stable (constante de module) : la carte n'est créée qu'une fois.
 */
export function useMap(
  containerRef: RefObject<HTMLDivElement | null>,
  options: UseMapOptions,
): UseMapResult {
  const [map, setMap] = useState<MaplibreMap | null>(null);
  const [styleRevision, setStyleRevision] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const controller = new AbortController();
    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    let instance: MaplibreMap | null = null;
    let kind: BasemapKind = preferredBasemap();
    let disposed = false;

    registerPmtilesProtocol();

    const loadStyle = () => buildBasemapStyle(kind, readPalette(), controller.signal);

    const applyStyle = async (target: MaplibreMap) => {
      const style = await loadStyle();
      if (!disposed) target.setStyle(style, { diff: false });
    };

    const onSchemeChange = () => {
      if (instance) void applyStyle(instance).catch(() => undefined);
    };

    const init = async () => {
      const style = await loadStyle();
      if (disposed) return;

      const interactive = options.interactive ?? true;
      const view = options.bounds
        ? { bounds: options.bounds, fitBoundsOptions: { padding: options.padding ?? 0 } }
        : { center: options.center, zoom: options.zoom };
      const created = new maplibregl.Map({
        container,
        style,
        ...view,
        interactive,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        maxPitch: 0,
        cooperativeGestures: interactive,
        transformRequest,
        locale: { ...LOCALE, 'Map.Title': options.label },
      });
      instance = created;
      created.touchZoomRotate.disableRotation();
      created.keyboard.disableRotation();
      if (interactive) {
        created.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      }

      created.on('error', (event) => {
        if (!isBasemapFailure(event, kind)) return;
        kind = 'openfreemap';
        void applyStyle(created).catch(() => undefined);
      });
      created.on('style.load', () => setStyleRevision((value) => value + 1));
      created.once('load', () => {
        // Sur carte étroite, MapLibre ouvre l'attribution compacte : on la replie (bouton « i »).
        const attribution = container.querySelector('.maplibregl-ctrl-attrib.maplibregl-compact');
        attribution?.classList.remove('maplibregl-compact-show');
        attribution?.removeAttribute('open');
        setMap(created);
      });
      darkQuery.addEventListener('change', onSchemeChange);
    };

    void init().catch(() => undefined);

    return () => {
      disposed = true;
      controller.abort();
      darkQuery.removeEventListener('change', onSchemeChange);
      instance?.remove();
    };
  }, [containerRef, options]);

  return { map, styleRevision };
}
