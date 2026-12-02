/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PMTILES_URL?: string;
  readonly VITE_PROTOMAPS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
