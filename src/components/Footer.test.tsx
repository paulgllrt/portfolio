import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { site } from '../content';
import { Footer } from './Footer';

describe('Footer', () => {
  it('propose l’e-mail en mailto, GitHub et LinkedIn', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: 'E-mail' })).toHaveAttribute(
      'href',
      `mailto:${site.email}`,
    );
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', site.liens.github);
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      site.liens.linkedin,
    );
  });

  it('n’affiche ni statut de recherche ni attribution des fonds de carte', () => {
    render(<Footer />);
    expect(screen.queryByText(site.recherche)).not.toBeInTheDocument();
    expect(screen.queryByText(/Protomaps/)).not.toBeInTheDocument();
  });
});
