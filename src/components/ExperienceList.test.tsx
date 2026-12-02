import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { etapeParcours, realisations, realisationsPubliees, type StationCv } from '../content';
import { ExperienceList } from './ExperienceList';

const rendre = (stations: StationCv[]) =>
  render(
    <MemoryRouter>
      <ExperienceList stations={stations} />
    </MemoryRouter>,
  );

describe('ExperienceList', () => {
  it.runIf(realisationsPubliees)(
    'le diaporama ne montre que des réalisations, pas les cartes du challenge',
    () => {
      rendre([{ id: 'sncf', titre: 'SNCF', parcoursId: 'nantes-sncf' }]);
      const attendues = realisations.filter(
        (r) => r.structure === 'SNCF Connect & Tech' && r.captures.length > 0,
      ).length;
      expect(attendues).toBeGreaterThan(0);
      expect(screen.queryByRole('link', { name: 'Voir la carte' })).toBeNull();
      const total = attendues > 6 ? attendues : 0;
      if (total) expect(screen.getByText(`1 / ${total}`)).toBeInTheDocument();
      else {
        expect(screen.getAllByRole('button', { name: /^Image \d+ sur \d+$/ })).toHaveLength(
          attendues,
        );
      }
      expect(screen.getByRole('link', { name: 'Voir la réalisation' })).toBeInTheDocument();
    },
  );

  it('n’affiche pas de lien « Voir sur la carte »', () => {
    rendre([
      { id: 'sncf', titre: 'SNCF', parcoursId: 'nantes-sncf' },
      { id: 'geovelo', titre: 'Geovelo', parcoursId: 'tours-geovelo' },
    ]);
    expect(screen.queryByRole('link', { name: /sur la carte/ })).toBeNull();
  });

  it('affiche une ligne par période, sans lieu en plus', () => {
    rendre([
      {
        id: 'sncf',
        titre: 'SNCF',
        parcoursId: 'nantes-sncf',
        periodes: ['depuis oct. 2025 · CDD · Nantes', 'mars – sept. 2025 · Stage M2 · Nantes'],
      },
    ]);
    const lignes = document.querySelectorAll('.experience__periodes li');
    expect([...lignes].map((l) => l.textContent)).toEqual([
      'depuis oct. 2025 · CDD · Nantes',
      'mars – sept. 2025 · Stage M2 · Nantes',
    ]);
  });

  it('met en gras l’intitulé des puces « fait »', () => {
    rendre([{ id: 'sncf', titre: 'SNCF', parcoursId: 'nantes-sncf' }]);
    const gras = document.querySelector('.experience__appris li strong');
    expect(gras).not.toBeNull();
    expect(gras?.nextSibling?.textContent).toMatch(/^:/);
  });

  it.runIf(realisationsPubliees)('sans réalisation liée, aucun diaporama', () => {
    rendre([
      { id: 'sncf', titre: 'SNCF', parcoursId: 'nantes-sncf' },
      { id: 'm2', titre: 'Master', parcoursId: 'lyon-m2' },
    ]);
    expect(screen.getAllByRole('complementary')).toHaveLength(1);
  });

  describe.runIf(!realisationsPubliees)('visuels des puces', () => {
    const etape = etapeParcours('nantes-sncf');
    const visuels = etape?.visuels ?? [];
    const puce = visuels[0]?.puce ?? 0;
    const items = etape?.fait ?? [];
    const bouton = (i: number) =>
      screen
        .getAllByRole('button', { pressed: false })
        .find((b) => b.textContent === items[i]?.replace(/^([^:]{1,59}):/, '$1:'));
    const image = () => screen.getByRole('complementary').querySelector('img');
    // Au-delà de 6 images, le carrousel affiche un compteur « 1 / n » au lieu des points.
    const indicateurs = () =>
      visuels.length > 6
        ? Number(screen.getByText(/^\d+ \/ \d+$/).textContent?.split(' / ')[1])
        : screen.getAllByRole('button', { name: /^Image \d+ sur \d+$/ }).length;

    it('montre tous les visuels de l’étape par défaut, sans lien vers les réalisations', () => {
      rendre([{ id: 'sncf', titre: 'SNCF', parcoursId: 'nantes-sncf' }]);
      expect(image()).toHaveAttribute('alt', visuels[0]?.legende);
      expect(image()).toHaveAttribute('loading', 'lazy');
      expect(indicateurs()).toBe(visuels.length);
      expect(screen.queryByRole('link', { name: /réalisation/i })).toBeNull();
    });

    it('Geovelo : les flèches font défiler les 3 visuels, dont la carte de contributions', () => {
      rendre([{ id: 'geovelo', titre: 'Geovelo', parcoursId: 'tours-geovelo' }]);
      const geovelo = etapeParcours('tours-geovelo')?.visuels ?? [];
      expect(geovelo).toHaveLength(3);
      const alts = geovelo.map(() => {
        const alt = image()?.getAttribute('alt');
        const suivant = screen.getByRole('button', { name: /Image suivante/ });
        if (!(suivant as HTMLButtonElement).disabled) fireEvent.click(suivant);
        return alt;
      });
      expect(alts).toEqual(geovelo.map((v) => v.legende));
      expect(geovelo.some((v) => v.src.includes('contributions'))).toBe(true);
    });

    it('le survol d’une puce affiche son image, le clic la maintient', () => {
      rendre([{ id: 'sncf', titre: 'SNCF', parcoursId: 'nantes-sncf' }]);
      const autre = visuels.find((v) => v.puce !== puce);
      expect(autre).toBeDefined();
      const cible = bouton(autre?.puce ?? 0);
      expect(cible).toBeDefined();
      if (!cible) return;
      fireEvent.mouseEnter(cible);
      expect(image()).toHaveAttribute('alt', autre?.legende);
      fireEvent.click(cible);
      fireEvent.mouseLeave(cible);
      expect(cible).toHaveAttribute('aria-pressed', 'true');
      expect(image()).toHaveAttribute('alt', autre?.legende);
    });

    it('une puce sans visuel reste du texte', () => {
      rendre([{ id: 'sncf', titre: 'SNCF', parcoursId: 'nantes-sncf' }]);
      const avec = new Set(visuels.map((v) => v.puce));
      const sans = items.findIndex((_, i) => !avec.has(i));
      expect(sans).toBeGreaterThanOrEqual(0);
      const liste = document.querySelector('.experience__appris');
      expect(liste?.querySelectorAll('button')).toHaveLength(avec.size);
      const texte = liste?.children[sans];
      expect(texte?.querySelector('button')).toBeNull();
      if (texte) fireEvent.mouseEnter(texte);
      expect(indicateurs()).toBe(visuels.length);
    });
  });
});
