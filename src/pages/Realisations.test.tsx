import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { realisations, savoirs } from '../content';
import { Realisations } from './Realisations';

const lignes = () => within(screen.getByRole('table')).getAllByRole('row').length - 1;
// Bouton-filtre « Libellé · N » (espaces tolérés autour du point médian).
const filtre = (libelle: string, total: number) =>
  screen.getByRole('button', { name: new RegExp(`^${libelle}\\s*·\\s*${total}$`) });

describe('Filtres de Réalisations', () => {
  it('une techno réduit le tableau, « Tout » le rétablit', async () => {
    render(
      <MemoryRouter initialEntries={['/realisations']}>
        <Realisations />
      </MemoryRouter>,
    );
    expect(lignes()).toBe(realisations.length);
    expect(filtre('Tout', realisations.length)).toHaveAttribute('aria-pressed', 'true');

    const python = realisations.filter((r) => r.technos.includes('Python')).length;
    fireEvent.click(filtre('Python', python));
    await waitFor(() => expect(lignes()).toBe(python));

    fireEvent.click(filtre('Tout', realisations.length));
    await waitFor(() => expect(lignes()).toBe(realisations.length));
  });

  it('?structure= ne garde que les réalisations de cette structure', () => {
    const structure = 'Geovelo';
    const attendu = realisations.filter((r) => r.structure === structure).length;
    render(
      <MemoryRouter initialEntries={[`/realisations?structure=${structure}`]}>
        <Realisations />
      </MemoryRouter>,
    );
    expect(attendu).toBeGreaterThan(0);
    expect(lignes()).toBe(attendu);
    expect(screen.getByText(`Structure : ${structure}`, { exact: false })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retirer ce filtre' }));
    expect(lignes()).toBe(realisations.length);
  });
});

describe('?techno= (liens des compétences)', () => {
  const technos = [...new Set(savoirs.flatMap((s) => (s.techno ? [s.techno] : [])))];

  it.each(technos)('%s filtre le tableau', (techno) => {
    const attendu = realisations.filter((r) => r.technos.includes(techno)).length;
    expect(attendu).toBeGreaterThan(0);
    render(
      <MemoryRouter initialEntries={[`/realisations?techno=${techno}`]}>
        <Realisations />
      </MemoryRouter>,
    );
    expect(lignes()).toBe(attendu);
  });
});
