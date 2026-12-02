import { assetUrl } from '../components/assetUrl';
import { CopyEmail } from '../components/CopyEmail';
import { texteBrut } from '../components/documentMeta';
import { PageTitle } from '../components/PageTitle';
import { RichText } from '../components/RichText';
import { cv, site } from '../content';
import './Contact.css';

/** Dernier segment du chemin de l'URL, soit l'identifiant du profil. */
const identifiant = (url: string) => new URL(url).pathname.split('/').filter(Boolean).pop() ?? url;

export function Contact() {
  const liens = [
    {
      label: 'GitHub',
      href: site.liens.github,
      profil: site.liens.github && identifiant(site.liens.github),
    },
    { label: 'LinkedIn', href: site.liens.linkedin, profil: site.nom },
    {
      label: 'OpenStreetMap',
      href: site.liens.osm,
      profil: site.liens.osm && identifiant(site.liens.osm),
    },
  ].filter((lien) => lien.href);

  return (
    <>
      <PageTitle rubrique="contact" description={texteBrut(site.intros.contact)} />

      <div className="contact">
        <section className="contact__bloc contact__bloc--ecrire" aria-labelledby="contact-email">
          <h2 id="contact-email" className="contact__sous-titre">
            Écrire
          </h2>
          <div className="contact__intro">
            <RichText text={site.intros.contact} />
          </div>
          <CopyEmail email={site.email} />
        </section>

        <section className="contact__bloc contact__bloc--cv" aria-labelledby="contact-cv">
          <h2 id="contact-cv" className="contact__sous-titre">
            CV
          </h2>
          <div className="contact__cv">
            <a
              href={assetUrl(cv.pdf)}
              target="_blank"
              rel="noopener noreferrer"
              className="contact__apercu"
            >
              <img
                src={assetUrl('cv-apercu.webp')}
                alt="Aperçu du CV de Paul Goullencourt (PDF)"
                width={660}
                height={934}
                loading="lazy"
              />
              <span className="visually-hidden">(nouvel onglet)</span>
            </a>
            <p className="contact__statut">{site.recherche}</p>
            <a
              className="contact__bouton"
              href={assetUrl(cv.pdf)}
              download="CV-Paul-Goullencourt.pdf"
            >
              Télécharger le CV
            </a>
          </div>
        </section>

        <section className="contact__bloc contact__bloc--liens" aria-labelledby="contact-liens">
          <h2 id="contact-liens" className="contact__sous-titre">
            Ailleurs
          </h2>
          <ul className="contact__liens">
            {liens.map((lien) => (
              <li key={lien.label}>
                <a href={lien.href} rel="noopener me">
                  <span className="contact__lien-nom">{lien.label}</span>
                  <span className="contact__lien-profil">{lien.profil}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
