import { useRef, useState } from 'react';
import './CopyEmail.css';

type Statut = 'idle' | 'copie' | 'selection';

/** Adresse e-mail sélectionnable + bouton « Copier » (repli : sélection du texte). */
export function CopyEmail({ email }: { email: string }) {
  const texteRef = useRef<HTMLSpanElement>(null);
  const [statut, setStatut] = useState<Statut>('idle');

  const selectionner = () => {
    const texte = texteRef.current;
    const selection = window.getSelection();
    if (!texte || !selection) return;
    const range = document.createRange();
    range.selectNodeContents(texte);
    selection.removeAllRanges();
    selection.addRange(range);
    setStatut('selection');
  };

  const copier = async () => {
    try {
      if (!navigator.clipboard) throw new Error('Presse-papiers indisponible');
      await navigator.clipboard.writeText(email);
      setStatut('copie');
    } catch {
      selectionner();
    }
  };

  return (
    <div className="copy-email">
      <span ref={texteRef} className="copy-email__adresse">
        {email}
      </span>
      <button type="button" className="copy-email__bouton" onClick={copier}>
        Copier
      </button>
      <p className="copy-email__statut" role="status">
        {statut === 'copie' && 'Copié'}
        {statut === 'selection' &&
          'Adresse sélectionnée : Ctrl + C (⌘ + C sur Mac) pour la copier.'}
      </p>
    </div>
  );
}
