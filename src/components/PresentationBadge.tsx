import './PresentationBadge.css';

export function PresentationBadge({ evenement }: { evenement: string }) {
  return <span className="presentation-badge">Présentée à {evenement}</span>;
}
