import { Link } from 'react-router-dom';
import type { Realisation } from '../content';
import { assetUrl } from './assetUrl';
import './RealisationsTable.css';

export function RealisationsTable({ realisations }: { realisations: Realisation[] }) {
  return (
    <table className="realisations-table">
      <thead>
        <tr>
          <th scope="col">
            <span className="visually-hidden">Aperçu</span>
          </th>
          <th scope="col">Projet</th>
          <th scope="col">Outils</th>
        </tr>
      </thead>
      <tbody>
        {realisations.map((r) => {
          const image = r.captures[0];
          return (
            <tr key={r.slug}>
              <td className="realisations-table__image">
                {image && (
                  <img src={assetUrl(image.src)} alt="" loading="lazy" width={320} height={200} />
                )}
              </td>
              <td className="realisations-table__projet">
                <p className="realisations-table__meta">
                  {r.annee} · {r.structure}
                </p>
                <Link to={`/realisations/${r.slug}`} className="realisations-table__lien">
                  {r.titre}
                </Link>
                <p className="realisations-table__resume">{r.resume}</p>
              </td>
              <td className="realisations-table__outils" data-label="Outils">
                {r.technos.join(' · ')}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
