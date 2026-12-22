import { useEffect, useMemo, useRef } from 'react';
import maplibregl, {
  type ExpressionSpecification,
  type GeoJSONSource,
  type GeoJSONSourceSpecification,
  type LngLatBoundsLike,
  type Map as MaplibreMap,
} from 'maplibre-gl';
import { cssVar, prefersReducedMotion } from '../map/colors';
import { useMap, type UseMapOptions } from '../map/useMap';
import type { OsmDonnees } from '../content';
import './OsmCarte.css';

type Point = OsmDonnees['points'][number];

const SOURCE = 'osm-contributions';
const POINTS = 'osm-contributions-points';
const chaleur = (index: number) => `osm-contributions-chaleur-${index}`;
/** Zoom à partir duquel le halo s'efface : il ne reste que les points. */
const ZOOM_POINTS = 11;
const PADDING = 24;
const FRANCE: [number, number, number, number] = [-5.2, 41.3, 9.6, 51.1];

function emprise(points: Point[]): [number, number, number, number] {
  if (points.length === 0) return FRANCE;
  let [ouest, sud, est, nord] = [180, 90, -180, -90];
  for (const [lat, lon] of points) {
    ouest = Math.min(ouest, lon);
    est = Math.max(est, lon);
    sud = Math.min(sud, lat);
    nord = Math.max(nord, lat);
  }
  // Un seul lieu : on élargit un peu pour ne pas zoomer au maximum.
  const marge = 0.01;
  return [ouest - marge, sud - marge, est + marge, nord + marge];
}

function geojson(points: Point[]): GeoJSONSourceSpecification['data'] {
  return {
    type: 'FeatureCollection',
    features: points.map(([lat, lon, m, c]) => ({
      type: 'Feature',
      properties: { m, c },
      geometry: { type: 'Point', coordinates: [lon, lat] },
    })),
  };
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function ajouterCouches(map: MaplibreMap, points: Point[], couleurs: string[], lnMax: number) {
  const hex = couleurs.map((c) => cssVar(c));
  // Poids sur une échelle logarithmique : un gros lot ne masque pas les petites retouches.
  const logM: ExpressionSpecification = ['ln', ['+', 1, ['get', 'm']]];
  // Nombre de comptes variable : l'expression `match` ne peut pas être typée statiquement.
  const parCompte = [
    'match',
    ['get', 'c'],
    ...hex.flatMap((couleur, i) => [i, couleur]),
    cssVar('--muted'),
  ] as unknown as ExpressionSpecification;

  map.addSource(SOURCE, { type: 'geojson', data: geojson(points) });

  // Un halo par compte, chacun dans sa couleur (une heatmap ne se colore pas par propriété).
  hex.forEach((couleur, i) => {
    map.addLayer({
      id: chaleur(i),
      type: 'heatmap',
      source: SOURCE,
      maxzoom: ZOOM_POINTS + 1,
      filter: ['==', ['get', 'c'], i],
      paint: {
        'heatmap-weight': ['interpolate', ['linear'], logM, 0, 0, lnMax, 1],
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.8, ZOOM_POINTS, 2.5],
        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 3, 6, 12, ZOOM_POINTS, 24],
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0,
          rgba(couleur, 0),
          0.2,
          rgba(couleur, 0.3),
          0.6,
          rgba(couleur, 0.6),
          1,
          rgba(couleur, 0.85),
        ],
        'heatmap-opacity': [
          'interpolate',
          ['linear'],
          ['zoom'],
          ZOOM_POINTS - 2,
          1,
          ZOOM_POINTS,
          0,
        ],
      },
    });
  });

  map.addLayer({
    id: POINTS,
    type: 'circle',
    source: SOURCE,
    paint: {
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        4,
        ['interpolate', ['linear'], logM, 0, 1.8, lnMax, 3.5],
        ZOOM_POINTS,
        ['interpolate', ['linear'], logM, 0, 3, lnMax, 10],
      ],
      'circle-color': parCompte,
      'circle-stroke-color': cssVar('--paper'),
      'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 4, 0.4, ZOOM_POINTS, 1],
      'circle-opacity': 0.95,
    },
  });
}

interface OsmCarteProps {
  points: Point[];
  /** Variables CSS des couleurs des comptes, dans l'ordre des index de `points`. */
  couleurs: string[];
  /** Index du compte affiché ; null = tous. */
  compte: number | null;
  /** Libellé du compte affiché, pour le nom accessible. */
  libelle: string;
}

/** Centre de chaque changeset : halo à petite échelle, points au zoom fort. */
export function OsmCarte({ points, couleurs, compte, libelle }: OsmCarteProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const options = useMemo<UseMapOptions>(
    () => ({
      bounds: emprise(points) as LngLatBoundsLike,
      padding: PADDING,
      label: 'Carte des contributions OpenStreetMap',
    }),
    [points],
  );
  const { map, styleRevision } = useMap(containerRef, options);

  const visibles = useMemo(
    () => (compte === null ? points : points.filter((p) => p[3] === compte)),
    [points, compte],
  );
  const lnMax = useMemo(() => Math.log(1 + Math.max(1, ...points.map((p) => p[2]))), [points]);

  useEffect(() => {
    if (!map) return;
    // Pas de retrait au démontage : map.remove() s'en charge avec la carte.
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric', maxWidth: 90 }), 'bottom-left');
  }, [map]);

  useEffect(() => {
    // `style` est vide sur une carte déjà détruite (rechargement à chaud).
    if (!map?.style) return;
    const source = map.getSource<GeoJSONSource>(SOURCE);
    if (source) source.setData(geojson(visibles));
    else ajouterCouches(map, visibles, couleurs, lnMax);
  }, [map, styleRevision, visibles, couleurs, lnMax]);

  // Recadrage au changement de compte (pas au premier affichage, déjà cadré par useMap).
  const compteCadre = useRef(compte);
  useEffect(() => {
    if (!map || compteCadre.current === compte) return;
    compteCadre.current = compte;
    map.fitBounds(emprise(visibles) as LngLatBoundsLike, {
      padding: PADDING,
      maxZoom: 13,
      animate: !prefersReducedMotion(),
    });
  }, [map, compte, visibles]);

  return (
    <figure className="osm-carte" aria-label={`Carte des contributions · ${libelle}`}>
      <div ref={containerRef} className="osm-carte__canvas" />
      <figcaption className="osm-carte__legende">
        <span>Centre de chaque changeset, hors imports nationaux</span>
        <span>{visibles.length.toLocaleString('fr-FR')} lieux</span>
      </figcaption>
    </figure>
  );
}
