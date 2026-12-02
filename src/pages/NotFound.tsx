import { Link } from 'react-router-dom';
import { PageTitle } from '../components/PageTitle';

export function NotFound() {
  return (
    <>
      <PageTitle title="Page introuvable" />
      <p>
        <Link to="/" className="cible-etendue">
          Revenir au parcours
        </Link>
      </p>
    </>
  );
}
