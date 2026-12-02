/// <reference types="vitest/config" />
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const DEFAULT_REPO = 'portfolio';

/**
 * Chemin de base pour GitHub Pages :
 * - BASE_PATH (variable d'environnement ou .env) s'il est défini ;
 * - sinon `/` pour un dépôt `<login>.github.io` ;
 * - sinon `/<nom-du-depot>/` (GITHUB_REPOSITORY en CI, `portfolio` en local).
 */
function resolveBase(env: Record<string, string>): string {
  if (env.BASE_PATH) {
    return `/${env.BASE_PATH.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
  }
  const repo = env.GITHUB_REPOSITORY?.split('/')[1] ?? DEFAULT_REPO;
  return repo.endsWith('.github.io') ? '/' : `/${repo}/`;
}

/**
 * URL publique du site (balises Open Graph, qui doivent être absolues) :
 * SITE_URL si défini, sinon https://<propriétaire>.github.io<base> en CI, sinon la base seule.
 */
function resolveSiteUrl(env: Record<string, string>, base: string): string {
  if (env.SITE_URL) return env.SITE_URL.replace(/\/?$/, '/');
  const owner = env.GITHUB_REPOSITORY?.split('/')[0];
  return owner ? `https://${owner.toLowerCase()}.github.io${base}` : base;
}

/**
 * Hôtes à ajouter à `connect-src` selon la source du fond de carte (voir src/map/basemap.ts) :
 * fichier PMTiles auto-hébergé, ou API et ressources Protomaps. OpenFreeMap est toujours autorisé.
 */
function resolveConnectExtra(env: Record<string, string>): string {
  const hotes = new Set<string>();
  const pmtiles = env.VITE_PMTILES_URL?.trim();
  if (pmtiles && /^https?:/i.test(pmtiles)) hotes.add(new URL(pmtiles).origin);
  if (env.VITE_PROTOMAPS_KEY?.trim()) {
    hotes.add('https://api.protomaps.com');
    hotes.add('https://protomaps.github.io');
  }
  return [...hotes].map((hote) => ` ${hote}`).join('');
}

const lireJson = <T>(chemin: string): T => JSON.parse(readFileSync(chemin, 'utf8')) as T;

/**
 * Tant que `realisationsPubliees` est faux, `dist/realisations/` ne garde que les fichiers
 * cités par `parcours.json › visuels` ; `public/` n'est pas touché. Le build échoue si un
 * autre fichier subsiste ou si un visuel cité manque.
 */
function elaguerRealisations(): Plugin {
  let sortie = '';
  let racine = '';
  return {
    name: 'elaguer-realisations',
    apply: 'build',
    configResolved(config) {
      racine = config.root;
      sortie = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const site = lireJson<{ realisationsPubliees: boolean }>(
        join(racine, 'src/content/site.json'),
      );
      if (site.realisationsPubliees) return;
      const dossier = join(sortie, 'realisations');
      if (!existsSync(dossier)) return;
      const parcours = lireJson<{ visuels?: { src: string }[] }[]>(
        join(racine, 'src/content/parcours.json'),
      );
      const gardes = new Set(
        parcours.flatMap((e) => (e.visuels ?? []).map((v) => v.src.replace(/^realisations\//, ''))),
      );
      for (const fichier of readdirSync(dossier)) {
        if (!gardes.has(fichier)) rmSync(join(dossier, fichier), { recursive: true });
      }
      const restants = new Set(readdirSync(dossier));
      const manquants = [...gardes].filter((f) => !restants.has(f));
      const enTrop = [...restants].filter((f) => !gardes.has(f));
      if (manquants.length || enTrop.length) {
        throw new Error(
          `dist/realisations : manquants ${manquants.join(', ') || '-'} ; en trop ${enTrop.join(', ') || '-'}`,
        );
      }
      console.log(`dist/realisations : ${restants.size} fichiers gardés (visuels du parcours)`);
    },
  };
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = resolveBase(env);
  // En développement, le serveur Vite préfixe lui-même la base des URL relatives.
  const siteUrl = command === 'serve' ? '' : resolveSiteUrl(env, base);
  // Le serveur de développement a besoin de scripts et styles en ligne (React Refresh, HMR).
  const dev = command === 'serve';
  const connectExtra = resolveConnectExtra(env) + (dev ? ' ws://localhost:* ws://127.0.0.1:*' : '');
  return {
    base,
    plugins: [
      react(),
      elaguerRealisations(),
      {
        name: 'site-url',
        // Après le traitement de Vite, qui préfixerait sinon la base une seconde fois.
        transformIndexHtml: {
          order: 'post',
          handler: (html) =>
            html
              .replaceAll('__SITE_URL__', siteUrl)
              .replace('__CSP_SCRIPT_DEV__', dev ? " 'unsafe-inline'" : '')
              .replace('__CSP_STYLE_DEV__', dev ? " 'unsafe-inline'" : '')
              .replace('__CSP_CONNECT_EXTRA__', connectExtra),
        },
      },
    ],
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
    build: {
      sourcemap: false,
      // maplibre-gl pèse à lui seul ~1 Mo minifié ; il est isolé dans un chunk chargé à la demande.
      chunkSizeWarningLimit: 1200,
    },
  };
});
