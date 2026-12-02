import type { Map as MaplibreMap } from 'maplibre-gl';
import { cssVar } from './colors';

const SOURCE = 'site-point';

/** Ajoute une station unique (cercle `--sheet` cerclé de `colorVar`) ; sans effet si déjà présente. */
export function addPointLayer(map: MaplibreMap, lng: number, lat: number, colorVar: string): void {
  if (map.getSource(SOURCE)) return;
  map.addSource(SOURCE, {
    type: 'geojson',
    data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [lng, lat] } },
  });
  map.addLayer({
    id: SOURCE,
    type: 'circle',
    source: SOURCE,
    paint: {
      'circle-radius': 8,
      'circle-color': cssVar('--sheet'),
      'circle-stroke-width': 4,
      'circle-stroke-color': cssVar(colorVar),
    },
  });
}
