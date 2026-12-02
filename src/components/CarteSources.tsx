import type { Carte } from '../content';
import './CarteSources.css';

/** Données, traitement et audience d'une carte ; les champs absents ne laissent aucune ligne. */
export function CarteSources({
  carte,
}: {
  carte: Pick<Carte, 'sources' | 'traitement' | 'vues' | 'lien'>;
}) {
  const { sources, traitement, vues, lien } = carte;
  if (!sources && !traitement && !vues && !lien) return null;
  return (
    <div className="carte-sources">
      {(sources || traitement) && (
        <dl className="carte-sources__liste">
          {sources && (
            <div>
              <dt>Données</dt>
              <dd>{sources}</dd>
            </div>
          )}
          {traitement && (
            <div>
              <dt>Traitement</dt>
              <dd>{traitement}</dd>
            </div>
          )}
        </dl>
      )}
      {(vues || lien) && (
        <div className="carte-sources__linkedin">
          {vues && (
            <p className="carte-sources__vues">
              <span className="carte-sources__reseau">LinkedIn</span>
              <span className="carte-sources__chiffre">{vues}</span>
            </p>
          )}
          {lien && (
            <a
              className="carte-sources__lien"
              href={lien}
              target="_blank"
              rel="noopener noreferrer"
            >
              Voir le post sur LinkedIn <span className="visually-hidden">(nouvel onglet)</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
