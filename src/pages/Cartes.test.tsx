import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Cartes } from './Cartes';

const rendre = (chemin: string) =>
  render(
    <MemoryRouter initialEntries={[chemin]}>
      <Routes>
        <Route path="/cartes" element={<Cartes />} />
        <Route path="/cartes/:id" element={<Cartes />} />
      </Routes>
    </MemoryRouter>,
  );

describe('Cartes', () => {
  it('ouvre la modale de la carte demandée (?carte=)', () => {
    rendre('/cartes?carte=2026-j25');
    expect(screen.getByRole('dialog', { name: /J25/ })).toHaveAttribute('open');
  });

  it('ouvre la modale de la carte demandée (/cartes/<id>)', () => {
    rendre('/cartes/2026-j25');
    expect(screen.getByRole('dialog', { name: /J25/ })).toHaveAttribute('open');
  });

  it('affiche la grille, sans bascule globe', () => {
    rendre('/cartes?vue=globe');
    expect(screen.queryByRole('button', { name: 'Globe' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Agrandir/ }).length).toBeGreaterThan(0);
  });
});
