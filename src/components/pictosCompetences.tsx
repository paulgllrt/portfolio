import type { ReactNode } from 'react';

/** Pictogrammes au trait (24 × 24) des savoirs sans logo officiel, par id de savoir. */
export const PICTOS_COMPETENCES: Record<string, ReactNode> = {
  photogrammetrie: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  'accessibilite-des-cartes': (
    <>
      <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  'gestion-de-projet-sig': (
    <>
      <rect x="9" y="3" width="6" height="4" />
      <rect x="3" y="17" width="6" height="4" />
      <rect x="15" y="17" width="6" height="4" />
      <path d="M12 7v5M6 17v-5h12v5" />
    </>
  ),
  'methodes-agiles': (
    <>
      <path d="M19 8a8 8 0 0 0-14 1M5 16a8 8 0 0 0 14-1" />
      <path d="M5 4v5h5M19 20v-5h-5" />
    </>
  ),
  'flux-ogc-wms-wfs': (
    <>
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="12" r="3" />
      <path d="M9 12h6" />
    </>
  ),
  'sql-pl-pgsql': (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>
  ),
  'pmtiles-geojson': (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
    </>
  ),
};
