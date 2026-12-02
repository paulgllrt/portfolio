import { Link } from 'react-router-dom';
import type { Realisation } from '../content';
import { PresentationBadge } from './PresentationBadge';
import './RealisationsTable.css';

export function RealisationsTable({ realisations }: { realisations: Realisation[] }) {
  return (
    <table className="realisations-table">
      <thead>
        <tr>
          <th scope="col">Année</th>
          <th scope="col">Projet</th>
          <th scope="col">Où</th>
          <th scope="col">Outils</th>
        </tr>
      </thead>
      <tbody>
        {realisations.map((r) => (
          <tr key={r.slug}>
            <td className="realisations-table__annee">{r.annee}</td>
            <td className="realisations-table__projet">
              <Link to={`/realisations/${r.slug}`} className="realisations-table__lien">
                {r.titre}
              </Link>
              <p className="realisations-table__resume">{r.resume}</p>
              {r.presenteeA && <PresentationBadge evenement={r.presenteeA.evenement} />}
            </td>
            <td className="realisations-table__ou" data-label="Où">
              {r.structure}
            </td>
            <td className="realisations-table__outils" data-label="Outils">
              {r.technos.join(' · ')}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
