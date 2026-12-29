import { lazy, type ComponentType } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { projetsPublies, realisationsPubliees } from './content';
import { Layout } from './components/Layout';
import { NotFound } from './pages/NotFound';
import { Parcours } from './pages/Parcours';

// L'accueil est chargé d'emblée ; les autres pages à la demande.
const page = <K extends string>(charger: () => Promise<Record<K, ComponentType>>, nom: K) =>
  lazy(() => charger().then((module) => ({ default: module[nom] })));

const Realisations = page(() => import('./pages/Realisations'), 'Realisations');
const Realisation = page(() => import('./pages/Realisation'), 'Realisation');
const Cartes = page(() => import('./pages/Cartes'), 'Cartes');
const Contact = page(() => import('./pages/Contact'), 'Contact');
const Osm = page(() => import('./pages/Osm'), 'Osm');
const Code = page(() => import('./pages/Code'), 'Code');

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Parcours />} />
          <Route
            path="realisations"
            element={
              projetsPublies ? (
                <Realisations />
              ) : (
                <Navigate to={realisationsPubliees ? '/realisations/osm' : '/'} replace />
              )
            }
          />
          <Route
            path="realisations/code"
            element={realisationsPubliees ? <Code /> : <Navigate to="/" replace />}
          />
          <Route
            path="realisations/osm"
            element={realisationsPubliees ? <Osm /> : <Navigate to="/" replace />}
          />
          <Route
            path="realisations/:slug"
            element={
              projetsPublies ? (
                <Realisation />
              ) : (
                <Navigate to={realisationsPubliees ? '/realisations/osm' : '/'} replace />
              )
            }
          />
          <Route path="cartes" element={<Cartes />} />
          <Route path="cartes/:id" element={<Cartes />} />
          <Route path="savoirs" element={<Navigate to="/" replace />} />
          <Route path="cv" element={<Navigate to="/" replace />} />
          <Route path="contact" element={<Contact />} />
          <Route path="osm" element={<Navigate to="/realisations/osm" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
