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
  it('additionne les comptes dans les chiffres clés, avec le détail par compte', () => {
    rendre();
    const chiffres = screen.getByRole('heading', { name: /En chiffres/ });
    expect(chiffres).toHaveTextContent('En chiffres, de mars 2024 à janvier 2025');
    const modifications = screen.getByText('modifications', { selector: 'dt' }).parentElement;
    expect(modifications).toHaveTextContent('120');
    expect(modifications).toHaveTextContent('Perso100');
    expect(modifications).toHaveTextContent('Stage20');
    const jours = screen.getByText('jours de contribution', { selector: 'dt' }).parentElement;
    expect(jours).toHaveTextContent('3');
    expect(
      screen.getByText('Données OpenStreetMap figées au 1 décembre 2026.'),
    ).toBeInTheDocument();
  });

  it('filtre le calendrier sur le compte choisi, puis revient à tous les comptes', () => {
    rendre();
    const tous = screen.getByRole('button', { name: 'Tous les comptes' });
    const compteB = screen.getByRole('button', { name: 'Stage' });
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

    fireEvent.click(screen.getByRole('button', { name: 'Perso' }));
    // Compte_A n'a rien en 2025 : l'année disparaît du calendrier.
    expect(screen.queryByLabelText(/janvier 2025 ·/)).not.toBeInTheDocument();
    expect(screen.getByLabelText('15 mars 2024 · 15 modifications · Perso')).toBeInTheDocument();

    fireEvent.click(tous);
    expect(tous).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('15 mars 2024 · 20 modifications · Perso')).toBeInTheDocument();
  });
});
