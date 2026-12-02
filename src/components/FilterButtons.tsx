import './FilterButtons.css';

export interface FilterOption {
  valeur: string;
  libelle: string;
  /** Compteur affiché après le libellé ; absent, aucun compteur. */
  total?: number;
}

interface FilterButtonsProps {
  /** Nom accessible du groupe de boutons. */
  label: string;
  /** Libellé de l'option « tout » (valeur null) ; sans libellé, pas d'option « tout ». */
  libelleTout?: string;
  total?: number;
  options: FilterOption[];
  active: string | null;
  onChange: (valeur: string | null) => void;
}

/** Rangée de boutons-filtres avec compteur ; l'option active est `aria-pressed`. */
export function FilterButtons({
  label,
  libelleTout,
  total,
  options,
  active,
  onChange,
}: FilterButtonsProps) {
  const toutes: { valeur: string | null; libelle: string; total?: number }[] = [
    ...(libelleTout ? [{ valeur: null, libelle: libelleTout, total }] : []),
    ...options,
  ];

  return (
    <div className="filter-buttons" role="group" aria-label={label}>
      {toutes.map((option) => (
        <button
          key={option.valeur ?? '__tout'}
          type="button"
          className="filter-buttons__bouton"
          aria-pressed={option.valeur === active}
          onClick={() => onChange(option.valeur)}
        >
          {option.libelle}
          {option.total !== undefined && (
            <span className="filter-buttons__compteur"> · {option.total}</span>
          )}
        </button>
      ))}
    </div>
  );
}
