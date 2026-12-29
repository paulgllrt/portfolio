import { NavLink } from 'react-router-dom';
import { projetsPublies } from '../content';
import './SousNavRealisations.css';

/** Onglets de la rubrique Réalisations : les projets détaillés, OpenStreetMap et le code. */
export function SousNavRealisations() {
  const classe = ({ isActive }: { isActive: boolean }) =>
    `sous-nav__lien${isActive ? ' sous-nav__lien--actif' : ''}`;
  return (
    <nav className="sous-nav" aria-label="Réalisations">
      {projetsPublies && (
        <NavLink to="/realisations" end className={classe}>
          Projets
        </NavLink>
      )}
      <NavLink to="/realisations/osm" className={classe}>
        OpenStreetMap
      </NavLink>
      <NavLink to="/realisations/code" className={classe}>
        Code
      </NavLink>
    </nav>
  );
}
