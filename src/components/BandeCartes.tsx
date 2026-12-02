import { Link } from 'react-router-dom';
import { cartes } from '../content';
import { assetUrl } from './assetUrl';
import './BandeCartes.css';

const MAX = 8;

// Cartes marquées « accueil » (les plus connues), dans l'ordre explicite `accueilOrdre`.
const CARTES_ACCUEIL = cartes
  .filter((c) => c.accueil)
  .sort((a, b) => (a.accueilOrdre ?? Infinity) - (b.accueilOrdre ?? Infinity))
  .slice(0, MAX);

/** Bandeau de miniatures statiques, aligné sur la largeur de son en-tête : mes cartes les plus connues. */
export function BandeCartes() {
  if (CARTES_ACCUEIL.length === 0) return null;
  return (
    <section className="bande-cartes" aria-label="Cartes du 30 Day Map Challenge">
      <p className="bande-cartes__entete">
        <span>#30DayMapChallenge 2026 · 30 cartes en 30 jours</span>
        <Link to="/cartes" className="bande-cartes__toutes">
          Voir les 30 cartes
        </Link>
      </p>
      <ul className="bande-cartes__liste">
        {CARTES_ACCUEIL.map((carte) => (
          <li key={carte.id} className="bande-cartes__item">
            <Link to={`/cartes?carte=${carte.id}`} className="bande-cartes__lien">
              <img
                src={assetUrl(carte.image)}
                alt={carte.titre}
                width={1200}
                height={1500}
                loading="lazy"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
