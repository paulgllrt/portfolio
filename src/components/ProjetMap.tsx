import { useEffect, useMemo, useRef } from 'react';
import { formatLat, formatLng } from '../map/format';
import { addPointLayer } from '../map/pointLayer';
import { useMap, type UseMapOptions } from '../map/useMap';
import './ProjetMap.css';

interface ProjetMapProps {
  lng: number;
  lat: number;
  lieu: string;
}

/** Petite carte de situation, non interactive. */
export function ProjetMap({ lng, lat, lieu }: ProjetMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const options = useMemo<UseMapOptions>(
    () => ({
      center: [lng, lat],
      zoom: 10,
      interactive: false,
      label: `Carte de situation : ${lieu}`,
    }),
    [lng, lat, lieu],
  );
  const { map, styleRevision } = useMap(containerRef, options);

  useEffect(() => {
    if (map) addPointLayer(map, lng, lat, '--c-realisations');
  }, [map, styleRevision, lng, lat]);

  return (
    <figure className="projet-map" aria-label={`Carte de situation : ${lieu}`}>
      <div ref={containerRef} className="projet-map__canvas" />
      <figcaption className="projet-map__legende">
        <span>Situation</span>
        <span>
          {formatLat(lat)} · {formatLng(lng)}
        </span>
      </figcaption>
    </figure>
  );
}
