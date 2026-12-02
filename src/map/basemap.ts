import maplibregl, {
  type ErrorEvent,
  type LayerSpecification,
  type RequestTransformFunction,
  type StyleSpecification,
} from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import { layers, namedFlavor, type Flavor } from '@protomaps/basemaps';
import type { MapPalette } from './colors';

export type BasemapKind = 'pmtiles' | 'protomaps' | 'openfreemap';

const PMTILES_URL = import.meta.env.VITE_PMTILES_URL?.trim() ?? '';
const PROTOMAPS_KEY = import.meta.env.VITE_PROTOMAPS_KEY?.trim() ?? '';

const PROTOMAPS_SOURCE = 'protomaps';
const PROTOMAPS_ASSETS = 'https://protomaps.github.io/basemaps-assets';
const OPENFREEMAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';
const OPENFREEMAP_GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';

const OSM = '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>';
const ATTRIBUTION_PROTOMAPS = `${OSM} · <a href="https://protomaps.com">Protomaps</a>`;
const ATTRIBUTION_OPENFREEMAP = `${OSM} · <a href="https://openfreemap.org">OpenFreeMap</a> · <a href="https://openmaptiles.org">OpenMapTiles</a>`;

/** Police des labels du site : glyphes générés et servis depuis public/fonts/. */
export const LABEL_FONT = 'Archivo SemiBold';
const LABEL_FONT_DIR = 'fonts/archivo-semibold';

/** Source préférée selon les variables d'environnement. */
export function preferredBasemap(): BasemapKind {
  if (PMTILES_URL) return 'pmtiles';
  if (PROTOMAPS_KEY) return 'protomaps';
  return 'openfreemap';
}

let pmtilesRegistered = false;

export function registerPmtilesProtocol(): void {
  if (pmtilesRegistered) return;
  const protocol = new Protocol();
  maplibregl.addProtocol('pmtiles', protocol.tile);
  pmtilesRegistered = true;
}

/** Redirige les glyphes de la police des labels vers les fichiers du site. */
export const transformRequest: RequestTransformFunction = (url, resourceType) => {
  if (String(resourceType) !== 'Glyphs' || !decodeURIComponent(url).includes(LABEL_FONT)) {
    return undefined;
  }
  const range = /(\d+-\d+)\.pbf/.exec(url)?.[1];
  if (!range) return undefined;
  const base = new URL(import.meta.env.BASE_URL, window.location.href);
  return { url: new URL(`${LABEL_FONT_DIR}/${range}.pbf`, base).href };
};

/** Vrai si l'erreur vient de la source du fond de carte (justifie la bascule). */
export function isBasemapFailure(event: ErrorEvent, kind: BasemapKind): boolean {
  if (kind === 'openfreemap') return false;
  return (event as ErrorEvent & { sourceId?: string }).sourceId === PROTOMAPS_SOURCE;
}

export async function buildBasemapStyle(
  kind: BasemapKind,
  palette: MapPalette,
  signal?: AbortSignal,
): Promise<StyleSpecification> {
  if (kind === 'openfreemap') return openFreeMapStyle(palette, signal);
  return protomapsStyle(kind, palette);
}

function protomapsStyle(kind: 'pmtiles' | 'protomaps', p: MapPalette): StyleSpecification {
  const source =
    kind === 'pmtiles'
      ? { type: 'vector' as const, url: `pmtiles://${PMTILES_URL}` }
      : {
          type: 'vector' as const,
          tiles: [
            `https://api.protomaps.com/tiles/v4/{z}/{x}/{y}.mvt?key=${encodeURIComponent(PROTOMAPS_KEY)}`,
          ],
          maxzoom: 15,
        };
  const flavorName = p.dark ? 'dark' : 'light';

  return {
    version: 8,
    glyphs: `${PROTOMAPS_ASSETS}/fonts/{fontstack}/{range}.pbf`,
    sprite: `${PROTOMAPS_ASSETS}/sprites/v4/${flavorName}`,
    sources: {
      [PROTOMAPS_SOURCE]: { ...source, attribution: ATTRIBUTION_PROTOMAPS },
    },
    layers: layers(PROTOMAPS_SOURCE, protomapsFlavor(namedFlavor(flavorName), p), { lang: 'fr' }),
  };
}

function protomapsFlavor(base: Flavor, p: MapPalette): Flavor {
  return {
    ...base,
    background: p.paper,
    earth: p.paper,
    water: p.water,
    park_a: p.green,
    park_b: p.green,
    wood_a: p.green,
    wood_b: p.green,
    scrub_a: p.green,
    scrub_b: p.green,
    glacier: p.sheet,
    sand: p.paper,
    beach: p.paper,
    zoo: p.green,
    hospital: p.urban,
    industrial: p.urban,
    school: p.urban,
    military: p.urban,
    aerodrome: p.urban,
    pedestrian: p.urban,
    runway: p.roadMinor,
    pier: p.paper,
    buildings: p.building,

    tunnel_other_casing: p.paper,
    tunnel_minor_casing: p.paper,
    tunnel_link_casing: p.paper,
    tunnel_major_casing: p.paper,
    tunnel_highway_casing: p.paper,
    tunnel_other: p.roadMinor,
    tunnel_minor: p.roadMinor,
    tunnel_link: p.roadMinor,
    tunnel_major: p.roadMinor,
    tunnel_highway: p.roadMinor,

    minor_service_casing: p.roadCasing,
    minor_casing: p.roadCasing,
    link_casing: p.roadCasing,
    major_casing_late: p.roadCasing,
    highway_casing_late: p.roadCasing,
    major_casing_early: p.roadCasing,
    highway_casing_early: p.roadCasing,
    other: p.roadMinor,
    minor_service: p.road,
    minor_a: p.road,
    minor_b: p.road,
    link: p.road,
    major: p.road,
    highway: p.road,

    bridges_other_casing: p.roadCasing,
    bridges_minor_casing: p.roadCasing,
    bridges_link_casing: p.roadCasing,
    bridges_major_casing: p.roadCasing,
    bridges_highway_casing: p.roadCasing,
    bridges_other: p.road,
    bridges_minor: p.road,
    bridges_link: p.road,
    bridges_major: p.road,
    bridges_highway: p.road,

    railway: p.roadCasing,
    boundaries: p.boundary,

    roads_label_minor: p.muted,
    roads_label_minor_halo: p.paper,
    roads_label_major: p.muted,
    roads_label_major_halo: p.paper,
    ocean_label: p.waterLabel,
    subplace_label: p.muted,
    subplace_label_halo: p.paper,
    city_label: p.muted,
    city_label_halo: p.paper,
    state_label: p.muted,
    state_label_halo: p.paper,
    country_label: p.muted,
    address_label: p.muted,
    address_label_halo: p.paper,

    pois: undefined,
    landcover: {
      barren: p.paper,
      farmland: p.paper,
      forest: p.green,
      glacier: p.sheet,
      grassland: p.paper,
      scrub: p.green,
      urban_area: p.urban,
    },
  };
}

async function openFreeMapStyle(p: MapPalette, signal?: AbortSignal): Promise<StyleSpecification> {
  try {
    const response = await fetch(OPENFREEMAP_STYLE, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const style = (await response.json()) as StyleSpecification;
    for (const source of Object.values(style.sources)) {
      if (source.type === 'vector') source.attribution = ATTRIBUTION_OPENFREEMAP;
    }
    style.layers = style.layers.map((layer) => restyleOpenMapTiles(layer, p));
    return style;
  } catch (error) {
    if (signal?.aborted) throw error;
    // Dernier recours : fond uni, pour que les couches du site restent visibles.
    return {
      version: 8,
      glyphs: OPENFREEMAP_GLYPHS,
      sources: {},
      layers: [{ id: 'background', type: 'background', paint: { 'background-color': p.paper } }],
    };
  }
}

type Props = Record<string, unknown>;

/** Couches OpenMapTiles dont les libellés sont des toponymes (pas les noms de rues). */
const TOPONYMES = ['place', 'water_name', 'waterway', 'aerodrome_label'];

/** Applique les tokens au style Positron (schéma OpenMapTiles). */
function restyleOpenMapTiles(layer: LayerSpecification, p: MapPalette): LayerSpecification {
  const id = layer.id;
  const paint: Props = { ...((layer as { paint?: Props }).paint ?? {}) };
  const layout: Props = { ...((layer as { layout?: Props }).layout ?? {}) };

  switch (layer.type) {
    case 'background':
      paint['background-color'] = p.paper;
      break;
    case 'fill':
      if (id === 'water') paint['fill-color'] = p.water;
      else if (/park|wood/.test(id)) paint['fill-color'] = p.green;
      else if (/ice|glacier/.test(id)) paint['fill-color'] = p.sheet;
      else if (/building/.test(id)) {
        paint['fill-color'] = p.building;
        paint['fill-outline-color'] = p.roadCasing;
      } else if (/pier/.test(id)) paint['fill-color'] = p.paper;
      else paint['fill-color'] = p.urban;
      break;
    case 'line':
      if (/waterway/.test(id)) paint['line-color'] = p.waterLine;
      else if (/boundary/.test(id)) paint['line-color'] = p.boundary;
      else if (/railway/.test(id)) {
        paint['line-color'] = /dashline/.test(id) ? p.paper : p.roadCasing;
      } else if (/casing/.test(id)) paint['line-color'] = p.roadCasing;
      else if (/pier/.test(id)) paint['line-color'] = p.paper;
      else if (/inner|runway$/.test(id)) paint['line-color'] = p.road;
      else paint['line-color'] = p.roadMinor;
      break;
    case 'symbol':
      if (/shield/.test(id)) {
        layout.visibility = 'none';
      } else {
        // Toponymes en français (name:fr), sinon nom latin, sinon nom local.
        const sourceLayer = (layer as { 'source-layer'?: string })['source-layer'] ?? '';
        if (TOPONYMES.includes(sourceLayer)) {
          layout['text-field'] = [
            'coalesce',
            ['get', 'name:fr'],
            ['get', 'name:latin'],
            ['get', 'name'],
          ];
        }
        paint['text-color'] = /water/.test(id) ? p.waterLabel : p.muted;
        paint['text-halo-color'] = p.paper;
      }
      break;
    default:
      break;
  }

  return { ...layer, paint, layout } as LayerSpecification;
}
