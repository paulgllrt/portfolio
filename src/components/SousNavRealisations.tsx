import { NavLink } from 'react-router-dom';
import './SousNavRealisations.css';

/** Onglets de la rubrique Réalisations : les projets détaillés et la page OpenStreetMap. */
export function SousNavRealisations() {
  const classe = ({ isActive }: { isActive: boolean }) =>
    `sous-nav__lien${isActive ? ' sous-nav__lien--actif' : ''}`;
  return (
    <nav className="sous-nav" aria-label="Réalisations">
      <NavLink to="/realisations" end className={classe}>
        Projets
      </NavLink>
      <NavLink to="/realisations/osm" className={classe}>
        OpenStreetMap
      </NavLink>
    </nav>
  );
}
