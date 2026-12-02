import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import './Lightbox.css';

interface LightboxProps {
  total: number;
  /** Élément ouvert, ou null si la modale est fermée. */
  index: number | null;
  onChange: (index: number | null) => void;
  /** Image de l'élément ouvert (URL résolue). */
  src?: string;
  /** Remplace l'image simple (ex. carrousel). */
  media?: ReactNode;
  /** Nom accessible de la modale. */
  label: string;
  /** `cote` : détails à droite de l'image sur grand écran. */
  variant?: 'cote';
  /** Détails affichés avec l'image (légende, métadonnées…). */
  children?: ReactNode;
}

/** Image en grand dans un <dialog> modal (focus piégé, Échap pour fermer, ← → pour naviguer). */
export function Lightbox({
  total,
  index,
  onChange,
  src,
  media,
  label,
  variant,
  children,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Élément qui a ouvert la modale : il retrouve le focus à la fermeture (tous navigateurs).
  const declencheurRef = useRef<HTMLElement | null>(null);
  const ouverte = index !== null && src !== undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (ouverte && !dialog.open) {
      declencheurRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    }
    if (!ouverte && dialog.open) dialog.close();
  }, [ouverte]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      onChange(null);
      const declencheur = declencheurRef.current;
      declencheurRef.current = null;
      if (declencheur?.isConnected) declencheur.focus();
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, [onChange]);

  const go = (step: number) => {
    if (index === null || total < 2) return;
    onChange((index + step + total) % total);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    // Maj + flèches : réservé aux images d'un carrousel.
    if (!event.shiftKey && event.key === 'ArrowLeft') go(-1);
    if (!event.shiftKey && event.key === 'ArrowRight') go(1);
    if (event.key === 'Escape') {
      event.preventDefault();
      dialogRef.current?.close();
    }
  };

  // Un clic sur le fond (hors du contenu) ferme la modale.
  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`lightbox${variant ? ` lightbox--${variant}` : ''}`}
      aria-label={label}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      {ouverte && (
        <div className="lightbox__contenu">
          <div className="lightbox__barre">
            <span className="lightbox__compteur">
              {index + 1} / {total}
            </span>
            <button
              type="button"
              className="lightbox__fermer"
              onClick={() => dialogRef.current?.close()}
            >
              Fermer
            </button>
          </div>
          <div className="lightbox__corps">
            {media ?? <img className="lightbox__image" src={src} alt="" loading="lazy" />}
            {children && <div className="lightbox__details">{children}</div>}
          </div>
          {total > 1 && (
            <div className="lightbox__nav">
              <button type="button" onClick={() => go(-1)}>
                ← Précédente
              </button>
              <button type="button" onClick={() => go(1)}>
                Suivante →
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
