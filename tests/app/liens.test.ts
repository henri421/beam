import { describe, expect, it } from 'vitest';
import { sortiesDuCalcul } from '../../app/src/liens';
import { modeleParDefaut } from '../../app/src/form';
import { calculerTout } from '../../app/src/sorties';
import { readFileSync } from 'node:fs';

describe('sorties publiees dans le projet (fiche V0, T8)', () => {
  const r = calculerTout(modeleParDefaut());
  if (!r.ok) throw new Error(r.message);

  it('une reaction par appui, en kN, avec G et la categorie de Q deduite des psi', () => {
    const s = sortiesDuCalcul(r.calcul);
    expect(s).toHaveLength(r.calcul.poutre.appuis.length);
    expect(s[0]).toMatchObject({ cle: 'R_A1', libelle: 'Réaction appui A1', unite: 'kN' });
    const total = s.reduce((t, x) => t + (x.parAction.G ?? 0), 0);
    expect(total).toBeCloseTo(r.calcul.comb.cas.G.equilibre.charges, 6);
    for (const x of s) expect(Object.keys(x.parAction).every((k) => k === 'G' || k === 'Q_A')).toBe(true);
  });

  it('rien sans calcul, ni avec des psi hors du tableau A1.1', () => {
    expect(sortiesDuCalcul(null)).toEqual([]);
    const c = structuredClone(r.calcul);
    c.modele.combinaisons.psi0 = '0.6';
    expect(sortiesDuCalcul(c)).toEqual([]);
  });

  it('la barre des feuilles publie ces sorties', () => {
    expect(readFileSync(new URL('../../app/src/main.ts', import.meta.url), 'utf8')).toMatch(/sorties: \(\) => sortiesDuCalcul\(calcul\)/);
  });
});
