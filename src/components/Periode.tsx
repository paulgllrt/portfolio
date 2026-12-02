import './Periode.css';

/** Ligne de dates « oct. 2025 – auj. · CDD » : date en gris, statut en couleur normale, sans coupure. */
export function Periode({ texte, className }: { texte: string; className?: string }) {
  const i = texte.indexOf(' · ');
  const classes = `periode${className ? ` ${className}` : ''}`;
  if (i < 0) {
    return (
      <span className={classes}>
        <span className="periode__date">{texte}</span>
      </span>
    );
  }
  return (
    <span className={classes}>
      <span className="periode__date">{texte.slice(0, i)}</span>
      {' · '}
      <span className="periode__statut">{texte.slice(i + 3)}</span>
    </span>
  );
}
