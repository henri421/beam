/**
 * Reactions d'appui par action, publiees pour les autres feuilles du projet (fiche V0, T8).
 *
 * Une feuille poteau ou semelle recoit les reactions NON combinees, par action, et les combine
 * selon sa propre norme. On publie donc, pour chaque appui :
 * - G : la reaction sous les charges permanentes ;
 * - Q : la plus grande reaction vers le bas sous les charges variables, chaque zone n'etant
 *   chargee que si elle augmente la reaction (meme regle que l'enveloppe exacte de l'outil).
 *
 * Les tassements ne sont pas publies : ce ne sont pas des charges pour l'element porteur.
 */
import type { CasCalcules } from './combinaisons';

/** Cle d'action de la suite pour une charge d'exploitation (`ParAction` d'aedificium-ui). */
export type CleExploitation = 'Q_A' | 'Q_C' | 'Q_E' | 'Q_H';

/**
 * Categorie de Q deduite de ses coefficients psi, tableau A1.1 de l'EN 1990 (valeurs
 * recommandees). Les categories de memes psi (A, B et G ; C, D et F) se combinent de la meme
 * facon : la premiere est retenue. `null` si les psi ne sont pas ceux d'une categorie.
 */
export function categorieDesPsi(psi0: number, psi1: number, psi2: number): CleExploitation | null {
  const table: [CleExploitation, number, number, number][] = [
    ['Q_A', 0.7, 0.5, 0.3],
    ['Q_C', 0.7, 0.7, 0.6],
    ['Q_E', 1.0, 0.9, 0.8],
    ['Q_H', 0, 0, 0],
  ];
  const t = table.find(([, a, b, c]) => Math.abs(a - psi0) < 1e-9 && Math.abs(b - psi1) < 1e-9 && Math.abs(c - psi2) < 1e-9);
  return t ? t[0] : null;
}

/** Reaction caracteristique de chaque appui : G, et Q la plus defavorable vers le bas (kN). */
export function reactionsParAction(cas: CasCalcules): { G: number; Q: number }[] {
  return cas.G.reactions.map((r, i) => ({
    G: r.R,
    Q: cas.Q.reduce((s, q) => s + (q === null ? 0 : Math.max(0, q.reactions[i].R)), 0),
  }));
}
