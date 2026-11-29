/**
 * Classeur Excel (fiche 11.3, T5 et T6) : mode valeurs. Les resultats du
 * calcul de structure sont des valeurs figees lues dans le noyau ; les
 * verifications sont en formules ; le tranchant vient du moteur commun.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { classeurDeCalcul, constatsAffichage, definirLangue, ecartsDeConcordance, versClasseur, verifierGabaritXlsx } from 'aedificium-ui';
import { classeurPoutre, nomSur, optionsLiees } from '../src/index';
import { EXEMPLES, acierParDefaut, ajusterFerraillage, type ModeleSaisie } from '../app/src/form';
import { calculerTout, type Calcul } from '../app/src/sorties';
import { classeurDuCalcul, fichierExcel } from '../app/src/excel';

afterEach(() => definirLangue('fr'));

const INFOS = { titre: 'Poutres continues', projet: 'Essai', element: 'Poutre P1', date: '2026-11-29' };

function calcul(m: ModeleSaisie): Calcul {
  const r = calculerTout(structuredClone(m));
  if (!r.ok) throw new Error(r.message);
  return r.calcul;
}

function modele(nom: string, modifier: (m: ModeleSaisie) => void = () => undefined): ModeleSaisie {
  const m = structuredClone(EXEMPLES[nom].modele);
  modifier(m);
  return m;
}

const acierActif = (m: ModeleSaisie): void => {
  m.acier = { ...acierParDefaut(), actif: true };
  ajusterFerraillage(m, 3);
};

const CAS: Array<[string, ModeleSaisie]> = [
  ['beton arme, trois travees', modele('ba-trois-travees')],
  ['beton arme non conforme (charge forte)', modele('ba-trois-travees', (m) => { m.charges[0].q = '120'; })],
  ['beton arme, section en T', modele('ba-trois-travees', (m) => { m.ba.forme = 'te'; })],
  ['acier', modele('trois-travees', acierActif)],
  ['sans materiau', modele('trois-travees')],
  ['deux consoles, forces ponctuelles', modele('deux-consoles')],
  ['encastree-appuyee, charge triangulaire', modele('encastree-appuyee')],
];

describe('concordance et gabarit', () => {
  for (const [nom, m] of CAS) {
    it(nom, () => {
      const c = classeurDuCalcul(calcul(m), INFOS);
      expect(ecartsDeConcordance(c)).toEqual([]);
      expect(verifierGabaritXlsx(classeurDeCalcul(c))).toEqual([]);
      const f = fichierExcel(c);
      expect(f.nom).toMatch(/^poutres-continues_Poutre-P1_2026-11-29\.xlsx$/);
    });
  }
});

describe('valeurs figees egales au noyau', () => {
  const c = calcul(modele('ba-trois-travees'));
  const x = classeurPoutre(c.poutre, c.direct, c.comb, c.profil, c.ba, c.acier, { titre: 't', projet: '', element: 'e', outil: 'poutres-continues', version: 'x', norme: 'n', date: '2026-11-29' });
  const lignes = new Map(x.calcul.flatMap((g) => g.lignes).map((l) => [l.nom, l]));

  it('synthese, enveloppes ELU et fleches', () => {
    expect(lignes.get('M_max_cq')?.valeur).toBe(c.direct.extremes.M_max.valeur);
    expect(lignes.get('V_max_cq')?.valeur).toBe(c.direct.extremes.V_max.valeur);
    c.comb.elu.travees.forEach((t, i) => {
      expect(lignes.get(`M_max_T${i + 1}`)?.valeur).toBe(t.M_max.valeur);
      expect(lignes.get(`V_min_T${i + 1}`)?.valeur).toBe(t.V_min.valeur);
    });
    c.comb.elu.appuis.forEach((a, i) => expect(lignes.get(`R_max_A${i + 1}`)?.valeur).toBe(a.R_max.valeur));
    c.comb.caracteristique.travees.forEach((t, i) => expect(lignes.get(`w_els_T${i + 1}`)?.valeur).toBe(t.w_max.valeur));
  });

  it('ces lignes sont sans formule', () => {
    for (const n of ['M_max_cq', 'M_max_T1', 'R_max_A1', 'w_els_T1']) expect(lignes.get(n)?.formule).toBeUndefined();
  });

  it('flexion : M_Ed et M_Rd du noyau, verification en formule sur les noms', () => {
    const f = c.ba!.resultat.zones[0].flexion!;
    expect(lignes.get('M_Ed_fT1')?.valeur).toBe(f.M_Ed);
    expect(lignes.get('M_Rd_fT1')?.valeur).toBe(f.M_Rd);
    const v = x.verifications.find((y) => y.nom === 'Flexion, travée 1' || y.sollicitation === 'M_Ed_fT1');
    expect(v?.sollicitation).toBe('M_Ed_fT1');
    expect(v?.resistance).toBe('M_Rd_fT1');
  });

  it('acier : taux du noyau retrouve par la resistance deduite', () => {
    const a = calcul(modele('trois-travees', acierActif));
    const y = classeurPoutre(a.poutre, a.direct, a.comb, a.profil, a.ba, a.acier, x.cartouche);
    const z = a.acier!.resultat.zones[0];
    const v = y.verifications.find((q) => q.sollicitation === 'M_Ed_acT1' && q.resistance === 'M_Rd_sect_T1');
    expect(v).toBeDefined();
    expect(v!.valeurSollicitation / v!.valeurResistance).toBeCloseTo(z.tauxSection as number, 9);
  });
});

describe('tranchant : moteur commun, jamais recrit', () => {
  it('les lignes de calcul egalent versClasseur(chemin).calcul.lignes', () => {
    const c = calcul(modele('ba-trois-travees'));
    const x = classeurPoutre(c.poutre, c.direct, c.comb, c.profil, c.ba, c.acier, { titre: 't', projet: '', element: 'e', outil: 'poutres-continues', version: 'x', norme: 'n', date: '2026-11-29' });
    const tous = c.ba!.resultat.zones.flatMap((z) => z.tranchant);
    expect(tous.length).toBeGreaterThan(0);
    const groupes = x.calcul.filter((g) => g.titre.startsWith('Effort tranchant avec cadres droits'));
    expect(groupes.length).toBeGreaterThan(0);
    groupes.forEach((g, k) => {
      const t = tous.find((u) => versClasseur(u.chemin, { prefixe: `t${k + 1}_`, liees: optionsLiees(u.chemin) }).calcul.lignes.every((l, i) => l.valeur === g.lignes[i].valeur && l.nom === g.lignes[i].nom));
      expect(t).toBeDefined();
      expect(g.lignes).toEqual(versClasseur(t!.chemin, { prefixe: `t${k + 1}_`, liees: optionsLiees(t!.chemin) }).calcul.lignes);
    });
    // chaque jeu a sa verification V_Ed / V_Rd du moteur
    expect(x.verifications.filter((v) => v.sollicitation.endsWith('_V_Ed')).length).toBe(groupes.length);
  });

  it('les donnees du chemin deja presentes (f_ck, f_yk, gamma_S) ne sont pas dupliquees', () => {
    const c = calcul(modele('ba-trois-travees'));
    const x = classeurPoutre(c.poutre, c.direct, c.comb, c.profil, c.ba, c.acier, { titre: 't', projet: '', element: 'e', outil: 'poutres-continues', version: 'x', norme: 'n', date: '2026-11-29' });
    const noms = x.donnees.flatMap((g) => g.lignes.map((l) => l.nom));
    expect(noms.filter((n) => n === 'f_ck').length).toBe(1);
    expect(noms.some((n) => /^t\d+_f_ck$/.test(n ?? ''))).toBe(false);
  });
});

describe('noms', () => {
  it('un nom qui ressemble a une cellule prend le prefixe v_', () => {
    expect(nomSur('k1')).toBe('v_k1');
    expect(nomSur('R1C1')).toBe('v_R1C1');
    expect(nomSur('c')).toBe('v_c');
    expect(nomSur('k_1')).toBe('k_1');
  });
  for (const [nom, m] of CAS) {
    it(`aucun doublon : ${nom}`, () => {
      const c = classeurDuCalcul(calcul(m), INFOS);
      const noms = [...c.donnees.flatMap((g) => g.lignes.map((l) => l.nom)), ...c.calcul.flatMap((g) => g.lignes.map((l) => l.nom))].filter((n): n is string => n !== undefined);
      expect(new Set(noms).size).toBe(noms.length);
    });
  }
});

describe('anglais', () => {
  for (const [nom, m] of [CAS[0], CAS[1], CAS[3], CAS[5]]) {
    it(`concordance intacte, rien en francais : ${nom}`, () => {
      const c = calcul(m);
      const fr = classeurDuCalcul(c, INFOS);
      definirLangue('en');
      const en = classeurDuCalcul(c, INFOS);
      expect(ecartsDeConcordance(en)).toEqual([]);
      expect(verifierGabaritXlsx(classeurDeCalcul(en))).toEqual([]);
      for (const [i, g] of fr.calcul.entries()) expect(en.calcul[i].titre).not.toBe(g.titre);
      for (const [i, g] of fr.donnees.entries()) expect(en.donnees[i].titre).not.toBe(g.titre);
      const textes = [
        ...en.donnees.flatMap((g) => [g.titre, ...g.lignes.flatMap((l) => [l.grandeur, l.source ?? '', typeof l.valeur === 'string' ? l.valeur : ''])]),
        ...en.calcul.flatMap((g) => [g.titre, ...g.lignes.flatMap((l) => [l.grandeur, l.clause ?? ''])]),
        ...en.verifications.flatMap((v) => [v.nom, v.clause ?? '']),
      ].filter((t) => t !== '');
      const constats = textes.flatMap((t) => constatsAffichage(t, { langue: 'en' }).map((x) => `${t} : ${x}`));
      expect(constats).toEqual([]);
    });
  }
});
