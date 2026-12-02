import { codeJour, type Carte } from '../content';
import { formatLat, formatLng } from '../map/format';
import { CarteSources } from './CarteSources';
import './CarteDetails.css';

/** Métadonnées d'une carte du 30 Day Map Challenge (modale). */
export function CarteDetails({ carte }: { carte: Carte }) {
  return (
    <div className="carte-details">
      <p className="carte-details__jour">
        {codeJour(carte)} · {carte.annee}
      </p>
      <h2 className="carte-details__titre">{carte.titre}</h2>
      <p className="carte-details__texte">{carte.texte}</p>
      <CarteSources carte={carte} />
      <dl className="carte-details__meta">
        <div>
          <dt>Thème</dt>
          <dd>{carte.theme}</dd>
        </div>
        <div>
          <dt>Lieu</dt>
          <dd>{carte.lieu}</dd>
        </div>
        <div>
          <dt>Coordonnées</dt>
          <dd className="carte-details__coord">
            {formatLat(carte.lat)} · {formatLng(carte.lng)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
