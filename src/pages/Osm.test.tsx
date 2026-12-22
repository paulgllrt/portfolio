import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { OsmDonnees } from '../content';
import { Osm } from './Osm';

const DONNEES: OsmDonnees = {
  genere: '2026-12-01',
  comptes: [
    {
      pseudo: 'Compte_A',
      contexte: 'Perso',
      couleur: '--c-osm-perso',
      profil: 'https://www.openstreetmap.org/user/Compte_A',
      premier: '2024-03-12',
      dernier: '2024-03-15',
      changesets: 3,
      modifications: 100,
      editeurs: { JOSM: 2, iD: 1 },
    },
    {
      pseudo: 'Compte_B',
      contexte: 'Stage',
      couleur: '--c-osm-geovelo',
      profil: 'https://www.openstreetmap.org/user/Compte_B',
      premier: '2024-03-15',
      dernier: '2025-01-02',
      changesets: 2,
      modifications: 20,
      editeurs: { iD: 2 },
    },
  ],
  jours: {
    '2024-03-12': { Compte_A: 85 },
    '2024-03-15': { Compte_A: 15, Compte_B: 5 },
    '2025-01-02': { Compte_B: 15 },
  },
  points: [
    [47.2, -1.55, 85, 0],
    [48.85, 2.35, 20, 1],
  ],
};

function rendre() {
  render(
    <MemoryRouter>
      <Osm donnees={DONNEES} />
    </MemoryRouter>,
  );
}

describe('Osm', () => {
  it('additionne les comptes dans une phrase, et détaille chaque compte sur la frise', () => {
    rendre();
    const resume = screen.getByText(/^Au total/);
    expect(resume).toHaveTextContent(
      'Au total, 120 modifications en 5 changesets, sur 3 jours entre mars 2024 et janvier 2025.',
    );
    expect(resume).toHaveTextContent('Données figées au 1 décembre 2026.');
    const perso = screen.getByRole('button', { name: /^Perso/ });
    expect(perso).toHaveTextContent('100 modifications · 3 changesets');
    expect(perso).toHaveTextContent('2 jours · mars 2024 · JOSM');
    expect(screen.getByRole('link', { name: /Compte_B/ })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/user/Compte_B',
    );
  });

  it('filtre le calendrier sur le compte choisi, puis revient à tous les comptes', () => {
    rendre();
    const tous = screen.getByRole('button', { name: 'Tous les comptes' });
    const compteB = screen.getByRole('button', { name: /^Stage/ });
    expect(tous).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('12 mars 2024 · 85 modifications · Perso')).toBeInTheDocument();
    // Jour partagé : la couleur et le libellé suivent le compte qui a le plus contribué.
    expect(screen.getByLabelText('15 mars 2024 · 20 modifications · Perso')).toBeInTheDocument();

    fireEvent.click(compteB);
    expect(compteB).toHaveAttribute('aria-pressed', 'true');
    expect(tous).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByLabelText('12 mars 2024 · aucune modification')).toBeInTheDocument();
    expect(screen.getByLabelText('15 mars 2024 · 5 modifications · Stage')).toBeInTheDocument();
    expect(screen.getByLabelText('2 janvier 2025 · 15 modifications · Stage')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Perso/ }));
    // Compte_A n'a rien en 2025 : l'année disparaît du calendrier.
    expect(screen.queryByLabelText(/janvier 2025 ·/)).not.toBeInTheDocument();
    expect(screen.getByLabelText('15 mars 2024 · 15 modifications · Perso')).toBeInTheDocument();

    fireEvent.click(tous);
    expect(tous).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('15 mars 2024 · 20 modifications · Perso')).toBeInTheDocument();
  });
});
