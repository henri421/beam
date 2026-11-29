/**
 * Sorties publiees dans le projet (fiche V0, T8) : la reaction de chaque appui, par action,
 * que le poteau ou la semelle qui le porte peut recevoir par le bouton « ⇠ » de sa barre.
 */
import type { SortiePubliee } from 'aedificium-ui';
import { categorieDesPsi, reactionsParAction } from '../../src/index';
import type { Calcul } from './sorties';

/**
 * Une sortie par appui, en kN. Rien n'est publie sans calcul, ni si les psi saisis ne sont
 * ceux d'aucune categorie du tableau A1.1 : la feuille qui recoit ne saurait pas combiner Q.
 */
export function sortiesDuCalcul(c: Calcul | null): SortiePubliee[] {
  if (c === null) return [];
  const m = c.modele.combinaisons;
  const cle = categorieDesPsi(Number(m.psi0), Number(m.psi1), Number(m.psi2));
  if (cle === null) return [];
  return reactionsParAction(c.comb.cas).map((r, i) => ({
    cle: `R_A${i + 1}`,
    libelle: `Réaction appui A${i + 1}`,
    unite: 'kN',
    parAction: r.Q === 0 ? { G: r.G } : { G: r.G, [cle]: r.Q },
  }));
}
