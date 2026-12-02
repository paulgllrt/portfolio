import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const INTERNE = /^\/(?![/\\])/;
const EXTERNE = /^https:\/\//i;

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const [whole, label, href] = match;
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    if (href && INTERNE.test(href)) {
      nodes.push(
        <Link key={index} to={href}>
          {label}
        </Link>,
      );
    } else if (href && EXTERNE.test(href)) {
      nodes.push(
        <a key={index} href={href} rel="noopener noreferrer">
          {label}
        </a>,
      );
    } else {
      // Cible refusée (javascript:, data:, http:, //hôte…) : le libellé reste en texte brut.
      nodes.push(label);
    }
    last = index + whole.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

interface RichTextProps {
  text: string;
  /** Classe appliquée à chaque paragraphe. */
  className?: string;
}

/** Texte de contenu : paragraphes séparés par une ligne vide, liens `[libellé](/chemin)` ou `[libellé](https://…)` ; toute autre cible est ignorée. */
export function RichText({ text, className }: RichTextProps) {
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim());
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className={className}>
          {renderInline(paragraph.trim())}
        </p>
      ))}
    </>
  );
}
