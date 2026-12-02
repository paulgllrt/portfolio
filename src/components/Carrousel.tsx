import { useEffect, useRef, useState, type ReactNode } from 'react';
import { assetUrl } from './assetUrl';
import './Carrousel.css';

interface CarrouselProps {
  titre: string;
  images: string[];
  /** Classe de l'image affichée (mise en page propre au conteneur). */
  imageClassName?: string;
  /** Texte alternatif de chaque image ; par défaut, « titre, image n sur N ». */
  alts?: string[];
  /** Légende de l'image affichée (ex. titre et lien d'une réalisation). */
  legende?: (index: number) => ReactNode;
  /** ← / → seuls changent d'image quand le focus est dans le carrousel (hors modale). */
  fleches?: boolean;
  /** Commandes affichées même pour une seule image : la hauteur ne change pas quand la liste varie. */
  commandesFixes?: boolean;
  /** Commandes sur une seule ligne sous la légende : flèches seules, points, compteur. */
  compact?: boolean;
}

const SEUIL_BALAYAGE = 40;
/** Au-delà, les points laissent la place au seul compteur. */
const MAX_POINTS = 6;

/** Images d'une carte. Sans plus d'une image : une simple <img>, sans commandes. */
export function Carrousel({
  titre,
  images,
  imageClassName,
  alts,
  legende,
  fleches,
  commandesFixes,
  compact,
}: CarrouselProps) {
  const [index, setIndex] = useState(0);
  // Nouvelle série d'images : retour à la première, sans remonter le composant (le focus reste en place).
  const serie = images.join('|');
  const [serieAffichee, setSerieAffichee] = useState(serie);
  if (serie !== serieAffichee) {
    setSerieAffichee(serie);
    setIndex(0);
  }
  const racine = useRef<HTMLDivElement>(null);
  const departX = useRef<number | null>(null);
  const total = images.length;
  const multiple = total > 1 || (commandesFixes === true && total === 1);

  const aller = (cible: number) => setIndex(Math.min(Math.max(cible, 0), total - 1));

  // Maj + ← / → : dans une modale, la touche vaut pour toute la modale ; sinon, quand le focus est dans le carrousel.
  useEffect(() => {
    const racineEl = racine.current;
    if (!racineEl || !multiple) return;
    const portee = racineEl.closest('dialog') ?? racineEl;
    const onKeyDown = (event: Event) => {
      const touche = event as KeyboardEvent;
      if (!touche.shiftKey && !fleches) return;
      if (touche.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0));
      if (touche.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, total - 1));
    };
    portee.addEventListener('keydown', onKeyDown);
    return () => portee.removeEventListener('keydown', onKeyDown);
  }, [multiple, total, fleches]);

  const src = images[index];
  if (!src) return null;

  if (!multiple) {
    const image = (
      <img className={imageClassName} src={assetUrl(src)} alt={alts?.[0] ?? ''} loading="lazy" />
    );
    if (!legende) return image;
    return (
      <div className="carrousel">
        {image}
        {legende(0)}
      </div>
    );
  }

  const points = total <= MAX_POINTS && (
    <ul className="carrousel__points">
      {images.map((_, i) => (
        <li key={i}>
          <button
            type="button"
            aria-label={`Image ${i + 1} sur ${total}`}
            aria-current={i === index ? 'true' : undefined}
            onClick={() => aller(i)}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      ref={racine}
      className="carrousel"
      role="group"
      aria-roledescription="carrousel"
      aria-label={`Images de ${titre}`}
      onTouchStart={(e) => {
        departX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const fin = e.changedTouches[0]?.clientX;
        if (departX.current !== null && fin !== undefined) {
          const ecart = fin - departX.current;
          if (Math.abs(ecart) > SEUIL_BALAYAGE) aller(index + (ecart < 0 ? 1 : -1));
        }
        departX.current = null;
      }}
    >
      <div className="carrousel__scene">
        <img
          className={imageClassName}
          src={assetUrl(src)}
          alt={alts?.[index] ?? `${titre}, image ${index + 1} sur ${total}`}
          loading="lazy"
        />
        {legende?.(index)}
      </div>
      {compact ? (
        <div className="carrousel__barre carrousel__barre--compact">
          <button
            type="button"
            className="carrousel__fleche"
            aria-label="Image précédente"
            disabled={index === 0}
            onClick={() => aller(index - 1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          {points}
          <span className="carrousel__repere" aria-live="polite">
            {index + 1} / {total}
          </span>
          <button
            type="button"
            className="carrousel__fleche"
            aria-label="Image suivante"
            disabled={index === total - 1}
            onClick={() => aller(index + 1)}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : (
        <>
          <div className="carrousel__barre">
            <button type="button" disabled={index === 0} onClick={() => aller(index - 1)}>
              <span aria-hidden="true">←</span> Image précédente
            </button>
            <span className="carrousel__repere" aria-live="polite">
              {index + 1} / {total}
            </span>
            <button type="button" disabled={index === total - 1} onClick={() => aller(index + 1)}>
              Image suivante <span aria-hidden="true">→</span>
            </button>
          </div>
          {points}
        </>
      )}
    </div>
  );
}
