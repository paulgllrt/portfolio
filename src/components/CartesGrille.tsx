import { codeJour, type Carte } from '../content';
import { assetUrl } from './assetUrl';
import './CartesGrille.css';

interface CartesGrilleProps {
  cartes: Carte[];
  onOpen: (index: number) => void;
}

export function CartesGrille({ cartes, onOpen }: CartesGrilleProps) {
  return (
    <ul className="cartes-grille">
      {cartes.map((carte, index) => (
        <li key={carte.id}>
          <figure className="cartes-grille__figure">
            <button
              type="button"
              className="cartes-grille__bouton"
              onClick={() => onOpen(index)}
              aria-label={`Agrandir ${codeJour(carte)} · ${carte.theme} : ${carte.titre}`}
            >
              <img src={assetUrl(carte.image)} alt="" loading="lazy" width={1200} height={1500} />
            </button>
            <figcaption className="cartes-grille__legende">
              <span>
                {codeJour(carte)} · {carte.theme}
              </span>
              <span className="cartes-grille__lieu">{carte.lieu}</span>
              {carte.images && carte.images.length > 1 && (
                <span className="cartes-grille__images">{carte.images.length} images</span>
              )}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
