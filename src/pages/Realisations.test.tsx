import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { realisations, savoirs } from '../content';
import { Realisations } from './Realisations';

const lignes = () => within(screen.getByRole('table')).getAllByRole('row').length - 1;

describe('Filtres de Réalisations', () => {
  it('?structure= ne garde que les réalisations de cette structure', () => {
    const structure = 'SNCF Connect & Tech';
    const attendu = realisations.filter((r) => r.structure === structure).length;
    render(
      <MemoryRouter initialEntries={[`/realisations?structure=${encodeURIComponent(structure)}`]}>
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
