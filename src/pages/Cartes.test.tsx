import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { describe, expect, it } from 'vitest';
import { Cartes } from './Cartes';

const sonde = {} as { navigate: ReturnType<typeof useNavigate>; recherche: () => string };
function Sonde() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    sonde.navigate = navigate;
    sonde.recherche = () => location.pathname + location.search;
  });
  return null;
}

const rendre = (chemin: string) =>
  render(
    <MemoryRouter initialEntries={[chemin]}>
      <Sonde />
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

  it("suit l'adresse quand elle change sur une page déjà montée", () => {
    rendre('/cartes');
    expect(screen.getByRole('dialog', { hidden: true })).not.toHaveAttribute('open');
    act(() => sonde.navigate('/cartes?carte=2026-j25'));
    expect(screen.getByRole('dialog', { name: /J25/ })).toHaveAttribute('open');
    act(() => sonde.navigate('/cartes/2026-j25'));
    expect(screen.getByRole('dialog', { name: /J25/ })).toHaveAttribute('open');
  });

  it("garde l'identifiant dans l'adresse tant que la carte est ouverte", () => {
    rendre('/cartes/2026-j25');
    expect(sonde.recherche()).toBe('/cartes?carte=2026-j25&annee=2026');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(sonde.recherche()).toBe('/cartes?annee=2026');
  });
});
