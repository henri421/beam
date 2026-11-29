import { describe, expect, it } from 'vitest';
import { calculerCas, categorieDesPsi, reactionsParAction, type Charge } from '../src/index';
import { appuiSimple, poutre, uniforme } from './fixtures';

/**
 * Poutre continue a deux travees egales de 5 m, g = 10 kN/m et q = 5 kN/m partout.
 * Valeurs de la poutre a deux travees sous charge uniforme w (formulaires classiques) :
 * appui de rive 0,375 wL, appui central 1,25 wL ; une seule travee chargee : rive 0,4375 wL
 * du cote charge, -0,0625 wL de l'autre.
 */
describe('reactions par action (fiche V0, T8)', () => {
  const Q: Charge = { ...uniforme(0, 10, 5), cas: 'Q' };
  const p = poutre(10, [appuiSimple(0), appuiSimple(5), appuiSimple(10)], [uniforme(0, 10, 10), Q]);
  const r = reactionsParAction(calculerCas(p));

  it('G : reactions sous les charges permanentes', () => {
    expect(r.map((x) => x.G)).toEqual([expect.closeTo(18.75, 6), expect.closeTo(62.5, 6), expect.closeTo(18.75, 6)]);
  });

  it('Q : seules les travees qui chargent l appui comptent', () => {
    // Rive : travee voisine seule, 0,4375 x 5 x 5 ; centre : les deux travees, 1,25 x 5 x 5.
    expect(r.map((x) => x.Q)).toEqual([expect.closeTo(10.9375, 6), expect.closeTo(31.25, 6), expect.closeTo(10.9375, 6)]);
  });

  it('categorie de Q deduite des psi du tableau A1.1', () => {
    expect(categorieDesPsi(0.7, 0.5, 0.3)).toBe('Q_A');
    expect(categorieDesPsi(0.7, 0.7, 0.6)).toBe('Q_C');
    expect(categorieDesPsi(1, 0.9, 0.8)).toBe('Q_E');
    expect(categorieDesPsi(0, 0, 0)).toBe('Q_H');
    expect(categorieDesPsi(0.6, 0.2, 0)).toBeNull();
  });
});
