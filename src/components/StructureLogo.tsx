import { assetUrl } from './assetUrl';
import './StructureLogo.css';

export interface LogoSource {
  logo?: string;
  /** Variante pour le thème sombre (mêmes proportions que `logo`). */
  logoSombre?: string;
  logoLargeur?: number;
  logoHauteur?: number;
}

interface StructureLogoProps extends LogoSource {
  alt: string;
  /** Hauteur d'affichage (px). */
  hauteur: number;
  /** Remplit le cadre du parent (contain, centré) au lieu d'imposer la hauteur. */
  cadre?: boolean;
}

/** Logo d'une structure ; null si aucun fichier n'est renseigné. */
export function StructureLogo({
  logo,
  logoSombre,
  logoLargeur = 1,
  logoHauteur = 1,
  alt,
  hauteur,
  cadre,
}: StructureLogoProps) {
  if (!logo) return null;
  return (
    <picture>
      {logoSombre && <source media="(prefers-color-scheme: dark)" srcSet={assetUrl(logoSombre)} />}
      <img
        className={cadre ? 'structure-logo structure-logo--cadre' : 'structure-logo'}
        src={assetUrl(logo)}
        alt={alt}
        width={Math.round((hauteur * logoLargeur) / logoHauteur)}
        height={hauteur}
        style={cadre ? undefined : { height: hauteur }}
        loading="lazy"
      />
    </picture>
  );
}
