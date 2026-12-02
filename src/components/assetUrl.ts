/** Résout un chemin de `public/` avec la base du site ; laisse les URL absolues intactes. */
export function assetUrl(src: string): string {
  if (/^(https?:)?\/\//.test(src)) return src;
  return `${import.meta.env.BASE_URL}${src.replace(/^\/+/, '')}`;
}
