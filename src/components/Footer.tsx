import { site } from '../content';
import './Footer.css';

export function Footer() {
  const liens = [
    { label: 'E-mail', href: site.email ? `mailto:${site.email}` : '' },
    { label: 'GitHub', href: site.liens.github },
    { label: 'LinkedIn', href: site.liens.linkedin },
    { label: 'OpenStreetMap', href: site.liens.osm },
  ].filter((lien) => lien.href);

  return (
    <footer className="site-footer">
      <div className="site-footer__inner container">
        <ul className="site-footer__links" aria-label="Liens externes">
          {liens.map((lien) => (
            <li key={lien.label}>
              <a href={lien.href} rel={lien.href.startsWith('mailto:') ? undefined : 'noopener me'}>
                {lien.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
