import { Suspense, useEffect, type MouseEvent } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import './Layout.css';

export function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Avec HashRouter, le fragment #contenu serait lu comme une route : on déplace le focus à la main.
  const skipToContent = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById('contenu')?.focus();
  };

  return (
    <div className="layout">
      <a className="skip-link" href="#contenu" onClick={skipToContent}>
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="layout__main container" tabIndex={-1}>
        <Suspense fallback={<div className="layout__chargement" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
