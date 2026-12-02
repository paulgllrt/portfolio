function definirBalise(attribut: 'name' | 'property', cle: string, contenu: string): void {
  let balise = document.head.querySelector<HTMLMetaElement>(`meta[${attribut}="${cle}"]`);
  if (!balise) {
    balise = document.createElement('meta');
    balise.setAttribute(attribut, cle);
    document.head.appendChild(balise);
  }
  balise.content = contenu;
}

/** Texte brut d'un contenu à liens `[libellé](cible)`. */
export function texteBrut(texte: string): string {
  return texte
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Titre de l'onglet, description et balises Open Graph de la page courante. */
export function definirMeta(titre: string, description: string): void {
  document.title = titre;
  definirBalise('name', 'description', description);
  definirBalise('property', 'og:title', titre);
  definirBalise('property', 'og:description', description);
}
