import { useEffect, useRef } from 'react';
import type { Map as MaplibreMap } from 'maplibre-gl';
import { LABEL_FONT } from '../map/basemap';
import { cssVar } from '../map/colors';
import { useMap, type UseMapOptions } from '../map/useMap';
import './ContactCarte.css';

const NANTES: [number, number] = [-1.5536, 47.2184];
const SOURCE = 'contact-nantes';

/** Grand Ouest : Nantes, avec Rennes, Angers et la côte pour se repérer. */
const OPTIONS: UseMapOptions = {
  bounds: [-3.4, 46.4, 0.2, 48.2],
  padding: 8,
  label: 'Carte : basé à Nantes',
  interactive: false,
};

function ajouterStation(map: MaplibreMap) {
  map.addSource(SOURCE, {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: { nom: 'Nantes' },
      geometry: { type: 'Point', coordinates: NANTES },
    },
  });
  // Station du plan de réseau : disque blanc cerclé de la couleur de la rubrique.
  map.addLayer({
    id: `${SOURCE}-station`,
    type: 'circle',
    source: SOURCE,
    paint: {
      'circle-radius': 7,
      'circle-color': cssVar('--station'),
      'circle-stroke-width': 4,
      'circle-stroke-color': cssVar('--c-savoirs'),
    },
  });
  map.addLayer({
    id: `${SOURCE}-nom`,
    type: 'symbol',
    source: SOURCE,
    layout: {
      'text-field': ['get', 'nom'],
      'text-font': [LABEL_FONT],
      'text-size': 15,
      'text-anchor': 'left',
      'text-offset': [1, 0],
    },
    paint: {
      'text-color': cssVar('--ink'),
      'text-halo-color': cssVar('--paper'),
      'text-halo-width': 2,
    },
  });
}

interface ContactCarteProps {
  legende: string;
}

/** Petite carte figée : où je suis basé. */
export function ContactCarte({ legende }: ContactCarteProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { map, styleRevision } = useMap(containerRef, OPTIONS);

  useEffect(() => {
    // `style` est vide sur une carte déjà détruite (rechargement à chaud).
    if (!map?.style || map.getSource(SOURCE)) return;
    ajouterStation(map);
  }, [map, styleRevision]);

  return (
    <figure className="contact-carte">
      <div ref={containerRef} className="contact-carte__canvas" />
      <figcaption className="contact-carte__legende">{legende}</figcaption>
    </figure>
  );
}
