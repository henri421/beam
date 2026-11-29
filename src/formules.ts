/**
 * Description du calcul pour le classeur Excel commun (fiche 11.3, T5 et T6) :
 * les saisies, les resultats du calcul de structure et les verifications. La
 * mise en page est celle d'aedificium-ui (`classeurDeCalcul`) ; ce module ne
 * fournit que des donnees.
 *
 * Mode VALEURS : moments, efforts, reactions et fleches sont des resultats du
 * noyau (methode des deplacements, enveloppes), ecrits en valeurs figees ; les
 * verifications restent en formules (sollicitation et resistance renvoient aux
 * noms). Le tranchant du beton arme vient du moteur commun : ses groupes sont
 * ceux de `versClasseur`, jamais recrits ici.
 *
 * Unites : m, kN, kN.m, mm, MPa.
 */

import {
  versClasseur,
  type CartoucheXlsx,
  type ClasseurCalcul,
  type GroupeXlsx,
  type LigneCalculXlsx,
  type LigneDonneeXlsx,
  type VerificationXlsx,
} from 'aedificium-ui';
import type { DonneesAcier, ResultatAcier } from './acier';
import type { DonneesBA, Flexion, ResultatBA } from './beton-arme';
import { libelleDisposition, type Determinant, type Enveloppe, type ResultatCombinaisons, type Zone } from './combinaisons';
import type { Poutre } from './modele';
import { nombreAffiche } from './nombres';
import type { ProfilPoutre, ValeurSourcee } from './norms/profil';
import type { ResultatPoutre } from './calcul';

const cote = (x: number): string => nombreAffiche(x, 3);

/** Plus petit nombre de decimales (0 a 3) qui ecrit la valeur sans la deformer. */
function decimalesDe(v: number): number {
  for (let d = 0; d < 3; d++) if (Math.abs(Number(v.toFixed(d)) - v) < 1e-9) return d;
  return 3;
}

/** Un nom qui ressemble a une cellule (A1, K3, R1C1) ou c, C, r, R seuls prend le prefixe v_. */
export function nomSur(nom: string): string {
  return /^[A-Za-z]{1,3}\d+$/.test(nom) || /^[Rr]\d*[Cc]\d*$/.test(nom) || /^[cCrR]$/.test(nom) ? `v_${nom}` : nom;
}

const donnee = (grandeur: string, symbole: string, nom: string, valeur: number, unite: string, source?: string, decimales?: number): LigneDonneeXlsx => ({
  grandeur, symbole, nom: nomSur(nom), valeur, unite, decimales: decimales ?? decimalesDe(valeur), source,
});
const texte = (grandeur: string, valeur: string, source?: string): LigneDonneeXlsx => ({ grandeur, symbole: '', valeur, unite: '', source });
/** Resultat du noyau, valeur figee (sans formule). */
const figee = (grandeur: string, symbole: string, nom: string, valeur: number, unite: string, clause?: string, decimales?: number): LigneCalculXlsx => ({
  grandeur, symbole, nom: nomSur(nom), valeur, unite, clause, decimales: decimales ?? 3,
});

/** Source abregee a sa clause (derniere partie) : la colonne Source est etroite. */
function court(s: ValeurSourcee): string {
  const parties = s.source.split(', ');
  return parties[parties.length - 1];
}

const SYMBOLES_PROFIL: ReadonlyArray<[keyof ProfilPoutre, string, string]> = [
  ['gamma_G_sup', 'γ_G,sup', 'Coefficient partiel des actions permanentes défavorables'],
  ['gamma_G_inf', 'γ_G,inf', 'Coefficient partiel des actions permanentes favorables'],
  ['gamma_Q', 'γ_Q', 'Coefficient partiel de l’action variable'],
  ['xi', 'ξ', 'Facteur de réduction des actions permanentes'],
  ['gamma_C', 'γ_C', 'Coefficient partiel du béton'],
  ['gamma_S', 'γ_S', 'Coefficient partiel de l’acier'],
  ['alpha_cc', 'α_cc', 'Coefficient de résistance en compression'],
  ['alpha_ct', 'α_ct', 'Coefficient de résistance en traction'],
];

/** Groupes de lignes de calcul d'une enveloppe : valeurs du noyau, figees. */
function lignesEnveloppe(env: Enveloppe, zones: Zone[]): GroupeXlsx<LigneCalculXlsx>[] {
  const l = (s: string, nom: string, lib: string, d: Determinant, u: string): LigneCalculXlsx =>
    figee(`${lib}, x = ${cote(d.x)} m ; ${libelleDisposition(env, zones, d)}`, s, nom, d.valeur, u, undefined, 2);
  return [
    ...env.travees.map((t, i) => ({
      titre: `${env.combinaison.nom} — ${t.nom}`,
      lignes: [
        l('M_max', `M_max_T${i + 1}`, 'moment maximal', t.M_max, 'kN·m'),
        l('M_min', `M_min_T${i + 1}`, 'moment minimal', t.M_min, 'kN·m'),
        l('V_max', `V_max_T${i + 1}`, 'effort tranchant maximal', t.V_max, 'kN'),
        l('V_min', `V_min_T${i + 1}`, 'effort tranchant minimal', t.V_min, 'kN'),
      ],
    })),
    {
      titre: `${env.combinaison.nom} — appuis`,
      lignes: env.appuis.flatMap((a, i) => [
        l(`R_max A${i + 1}`, `R_max_A${i + 1}`, 'réaction maximale', a.R_max, 'kN'),
        l(`R_min A${i + 1}`, `R_min_A${i + 1}`, 'réaction minimale', a.R_min, 'kN'),
        l(`M_min A${i + 1}`, `M_min_A${i + 1}`, 'moment sur appui minimal', a.M_min, 'kN·m'),
      ]),
    },
  ];
}

/** Flexion d'une section : groupe de valeurs et verification M_Ed / M_Rd (absente sans aciers choisis). */
function flexion(titre: string, nom: string, f: Flexion | null, verifNom: string): { groupe: GroupeXlsx<LigneCalculXlsx> | null; verif: VerificationXlsx | null } {
  if (f === null) return { groupe: null, verif: null };
  const lignes: LigneCalculXlsx[] = [
    figee('moment de calcul', 'M_Ed', `M_Ed_${nom}`, f.M_Ed, 'kN·m', undefined, 2),
    figee('aciers tendus nécessaires', 'A_s,req', `As_req_${nom}`, f.As_req, 'mm²', '§9.2.1.1', 0),
    figee('aciers comprimés nécessaires', 'A_s2,req', `As2_req_${nom}`, f.As2_req, 'mm²', undefined, 0),
    figee('minimum §9.2.1.1', 'A_s,min', `As_min_${nom}`, f.As_min, 'mm²', '§9.2.1.1', 0),
    figee('axe neutre', 'x_u/d', `xu_d_${nom}`, f.xu_d_req, '-', '§5.5(4)', 3),
  ];
  let verif: VerificationXlsx | null = null;
  if (f.M_Rd !== null) {
    lignes.push(figee('moment résistant des aciers choisis', 'M_Rd', `M_Rd_${nom}`, f.M_Rd, 'kN·m', '§6.1', 2));
    if (f.M_Rd > 0) {
      verif = { nom: verifNom, sollicitation: nomSur(`M_Ed_${nom}`), resistance: nomSur(`M_Rd_${nom}`), unite: 'kN·m', valeurSollicitation: f.M_Ed, valeurResistance: f.M_Rd, decimales: 2, clause: '§6.1' };
    }
  }
  return { groupe: { titre, lignes }, verif };
}

/** Groupes et verifications du tranchant du beton arme : un jeu par ensemble de valeurs distinct (comme la note). */
function tranchant(ba: ResultatBA): { donnees: GroupeXlsx<LigneDonneeXlsx>[]; calcul: GroupeXlsx<LigneCalculXlsx>[]; verifications: VerificationXlsx[] } {
  const parValeurs = new Map<string, { chemin: ResultatBA['zones'][number]['tranchant'][number]['chemin']; lieux: string[] }>();
  let total = 0;
  for (const z of ba.zones) {
    for (const t of z.tranchant) {
      const cle = [...t.chemin.donnees, ...t.chemin.etapes].map((e) => e.valeur).join('|');
      const deja = parValeurs.get(cle) ?? { chemin: t.chemin, lieux: [] };
      deja.lieux.push(`${z.zone.nom}, x = ${cote(t.x)} m`);
      parValeurs.set(cle, deja);
      total++;
    }
  }
  const sortie = { donnees: [] as GroupeXlsx<LigneDonneeXlsx>[], calcul: [] as GroupeXlsx<LigneCalculXlsx>[], verifications: [] as VerificationXlsx[] };
  [...parValeurs.values()].forEach((v, k) => {
    const ou = v.lieux.length === total ? 'toutes les extrémités de zone' : v.lieux.join(' ; ');
    const g = versClasseur(v.chemin, { titre: `${v.chemin.nom} — ${ou}`, prefixe: `t${k + 1}_`, liees: optionsLiees(v.chemin) });
    sortie.donnees.push(g.donnees);
    sortie.calcul.push(g.calcul);
    sortie.verifications.push(g.verification);
  });
  return sortie;
}

/** Donnees du chemin du tranchant deja presentes dans le classeur (f_ck, f_yk des cadres, gamma_S). */
export function optionsLiees(chemin: { donnees: readonly { nom: string }[] }): Record<string, string> {
  const liees: Record<string, string> = {};
  const a = (nomChemin: string, nomClasseur: string): void => {
    if (chemin.donnees.some((d) => d.nom === nomChemin)) liees[nomChemin] = nomClasseur;
  };
  a('f_ck', 'f_ck');
  a('f_ywk', 'f_yk');
  a('gamma_S', 'gamma_S');
  return liees;
}

/**
 * Le classeur du calcul. `ba` et `acier` sont absents quand la poutre n'est
 * pas verifiee dans ce materiau.
 */
export function classeurPoutre(
  poutre: Poutre,
  direct: ResultatPoutre,
  comb: ResultatCombinaisons,
  profil: ProfilPoutre,
  ba: { donnees: DonneesBA; resultat: ResultatBA } | null,
  acier: { donnees: DonneesAcier; resultat: ResultatAcier } | null,
  cartouche: CartoucheXlsx
): ClasseurCalcul {
  const donnees: GroupeXlsx<LigneDonneeXlsx>[] = [];
  const calcul: GroupeXlsx<LigneCalculXlsx>[] = [];
  const verifications: VerificationXlsx[] = [];

  // --- Donnees : poutre, appuis, charges, coefficients.
  donnees.push({
    titre: 'Poutre',
    lignes: [
      donnee('longueur totale', 'L', 'L_poutre', poutre.longueur, 'm'),
      donnee('rigidité de flexion', 'EI', 'EI', poutre.EI, 'kN·m²', undefined, 0),
      ...poutre.rotules.map((x, i) => donnee('rotule interne', `x_r${i + 1}`, `x_rot${i + 1}`, x, 'm')),
    ],
  });
  donnees.push({
    titre: 'Appuis',
    lignes: poutre.appuis.flatMap((a, i) => {
      const n = i + 1;
      const l: LigneDonneeXlsx[] = [donnee('abscisse de l’appui', `x_A${n}`, `x_A${n}`, a.x, 'm')];
      if ('tassement' in a && a.tassement !== 0) l.push(donnee('tassement imposé', `s_A${n}`, `tass_A${n}`, a.tassement, 'mm'));
      if (a.type === 'ressort' && a.k_vertical > 0) l.push(donnee('raideur verticale', `k_v A${n}`, `kv_A${n}`, a.k_vertical, 'kN/m', undefined, 0));
      if ((a.type === 'ressort' || a.type === 'encastrement-elastique') && a.k_rotation > 0) l.push(donnee('raideur en rotation', `k_θ A${n}`, `kr_A${n}`, a.k_rotation, 'kN·m/rad', undefined, 0));
      return l;
    }),
  });
  if (poutre.charges.length > 0) {
    donnees.push({
      titre: 'Charges',
      lignes: poutre.charges.flatMap((ch, i) => {
        const n = i + 1;
        const s = `C${n} (${ch.cas ?? 'G'})`;
        switch (ch.type) {
          case 'ponctuelle':
            return [donnee('intensité de la force', `P ${s}`, `P_C${n}`, ch.P, 'kN'), donnee('abscisse de la charge', `x ${s}`, `x_C${n}`, ch.x, 'm')];
          case 'moment':
            return [donnee('intensité du moment', `M ${s}`, `M_C${n}`, ch.M, 'kN·m'), donnee('abscisse de la charge', `x ${s}`, `x_C${n}`, ch.x, 'm')];
          case 'repartie':
            return [donnee('intensité de la charge répartie', `q ${s}`, `q_C${n}`, ch.q, 'kN/m'), donnee('début de la charge', `a ${s}`, `a_C${n}`, ch.a, 'm'), donnee('fin de la charge', `b ${s}`, `b_C${n}`, ch.b, 'm')];
          default:
            return [
              donnee('intensité en a de la charge linéaire', `q_a ${s}`, `qa_C${n}`, ch.q_a, 'kN/m'),
              donnee('intensité en b de la charge linéaire', `q_b ${s}`, `qb_C${n}`, ch.q_b, 'kN/m'),
              donnee('début de la charge', `a ${s}`, `a_C${n}`, ch.a, 'm'),
              donnee('fin de la charge', `b ${s}`, `b_C${n}`, ch.b, 'm'),
            ];
        }
      }),
    });
  }
  donnees.push({
    titre: 'Combinaisons',
    lignes: SYMBOLES_PROFIL.filter(([k]) => ba !== null || ['gamma_G_sup', 'gamma_G_inf', 'gamma_Q', 'xi'].includes(k)).map(([k, s, g]) => {
      const v = profil[k] as ValeurSourcee;
      return donnee(g, s, k, v.valeur, '-', court(v), 3);
    }),
  });
  if (ba !== null) {
    const s = ba.donnees.section;
    donnees.push({
      titre: 'Béton armé',
      lignes: [
        texte('section', s.forme === 'te' ? 'en T' : 'rectangulaire'),
        donnee('largeur d’âme', 'b_w', 'b_w', s.b_w, 'mm'),
        donnee('hauteur totale', 'h', 'h_section', s.h, 'mm'),
        ...(s.forme === 'te' ? [donnee('largeur participante de la table', 'b_eff', 'b_eff', s.b_eff, 'mm'), donnee('épaisseur de la table', 'h_f', 'h_f', s.h_f, 'mm')] : []),
        donnee('résistance caractéristique du béton', 'f_ck', 'f_ck', ba.donnees.fck, 'MPa'),
        donnee('limite d’élasticité des aciers', 'f_yk', 'f_yk', ba.donnees.fyk, 'MPa'),
        donnee('distance des aciers inférieurs', 'a_inf', 'a_inf', ba.donnees.a_inf, 'mm'),
        donnee('distance des aciers supérieurs', 'a_sup', 'a_sup', ba.donnees.a_sup, 'mm'),
        donnee('inclinaison des bielles', 'cot θ', 'cot_theta_ba', ba.donnees.cotTheta, '-'),
      ],
    });
  }
  if (acier !== null) {
    donnees.push({
      titre: 'Acier',
      lignes: [
        texte('profil', acier.resultat.profil.nom),
        texte('nuance', acier.donnees.nuance),
        donnee('flèche limite L / n', 'n', 'n_fleche', acier.donnees.flecheLimite, '-', undefined, 0),
      ],
    });
  }

  // --- Calcul : resultats du noyau (valeurs figees).
  const e = direct.extremes;
  calcul.push({
    titre: 'Caractéristique G + Q — Synthèse',
    lignes: [
      figee('somme des charges verticales (vers le bas)', 'SF', 'SF', direct.equilibre.charges, 'kN', undefined, 2),
      figee('somme des réactions verticales (vers le haut)', 'SR', 'SR', direct.equilibre.reactions, 'kN', undefined, 2),
      figee(`moment maximal, x = ${cote(e.M_max.x)} m`, 'M_max', 'M_max_cq', e.M_max.valeur, 'kN·m', undefined, 2),
      figee(`moment minimal, x = ${cote(e.M_min.x)} m`, 'M_min', 'M_min_cq', e.M_min.valeur, 'kN·m', undefined, 2),
      figee(`effort tranchant extrême, x = ${cote(e.V_max.x)} m`, 'V_max', 'V_max_cq', e.V_max.valeur, 'kN', undefined, 2),
      figee(`flèche extrême, x = ${cote(e.w_max.x)} m`, 'w_max', 'w_max_cq', e.w_max.valeur, 'mm', undefined, 2),
    ],
  });
  calcul.push(...lignesEnveloppe(comb.elu, comb.cas.zones));
  calcul.push({
    titre: `${comb.caracteristique.combinaison.nom} — flèche`,
    lignes: comb.caracteristique.travees.map((t, i) => {
      const d = t.w_max;
      return figee(`flèche extrême, x = ${cote(d.x)} m ; ${libelleDisposition(comb.caracteristique, comb.cas.zones, d)}`, 'w_max', `w_els_T${i + 1}`, d.valeur, 'mm', undefined, 2);
    }),
  });

  // --- Beton arme : flexion (valeurs, verification M_Ed / M_Rd) et tranchant (moteur commun).
  if (ba !== null) {
    ba.resultat.zones.forEach((z, j) => {
      const f = flexion(`Béton armé — ${z.zone.nom}, aciers inférieurs`, `fT${j + 1}`, z.flexion, `Flexion, ${z.zone.nom}`);
      if (f.groupe) calcul.push(f.groupe);
      if (f.verif) verifications.push(f.verif);
    });
    ba.resultat.appuis.forEach((a, i) => {
      const f = flexion(`Béton armé — appui A${i + 1}, aciers supérieurs`, `fA${i + 1}`, a.flexion, `Flexion, appui x = ${cote(a.x)} m`);
      if (f.groupe) calcul.push(f.groupe);
      if (f.verif) verifications.push(f.verif);
    });
    const t = tranchant(ba.resultat);
    donnees.push(...t.donnees);
    calcul.push(...t.calcul);
    verifications.push(...t.verifications);
  }

  // --- Acier : valeurs du noyau ; la resistance d'une verification est M_Ed / taux (calcul local).
  if (acier !== null) {
    acier.resultat.zones.forEach((z, j) => {
      const n = j + 1;
      const lignes: LigneCalculXlsx[] = [
        figee('moment maximal en valeur absolue, ELU', 'M_Ed', `M_Ed_acT${n}`, z.M_Ed, 'kN·m', undefined, 2),
        figee('effort tranchant maximal, ELU', 'V_Ed', `V_Ed_acT${n}`, z.V_Ed, 'kN', undefined, 2),
        figee('longueur entre maintiens', 'L_LT', `L_LT_T${n}`, z.L_LT, 'm', undefined, 2),
      ];
      const ajouter = (verifNom: string, clause: string, sollicitation: string, symboleS: string, valeurS: number, taux: number | null, nomR: string, symboleR: string, libR: string): void => {
        if (taux === null || !(taux > 0) || !Number.isFinite(taux)) return;
        const res = valeurS / taux;
        lignes.push(figee(libR, symboleR, nomR, res, symboleS === 'w' ? 'mm' : symboleS === 'V_Ed' ? 'kN' : 'kN·m', clause, 2));
        verifications.push({ nom: `${verifNom}, ${z.zone.nom}`, sollicitation, resistance: nomSur(nomR), unite: symboleS === 'w' ? 'mm' : symboleS === 'V_Ed' ? 'kN' : 'kN·m', valeurSollicitation: valeurS, valeurResistance: res, decimales: 2, clause });
      };
      ajouter('Section', '§6.2', `M_Ed_acT${n}`, 'M_Ed', z.M_Ed, z.tauxSection, `M_Rd_sect_T${n}`, 'M_y,V,Rd', 'moment résistant de section');
      ajouter('Cisaillement', '§6.2.6', `V_Ed_acT${n}`, 'V_Ed', z.V_Ed, z.tauxCisaillement, `V_Rd_T${n}`, 'V_pl,Rd', 'résistance plastique au cisaillement');
      ajouter('Déversement', '§6.3.2', `M_Ed_acT${n}`, 'M_Ed', z.M_Ed, z.tauxDeversement, `M_b_Rd_T${n}`, 'M_b,Rd', 'moment résistant au déversement');
      lignes.push(figee('flèche caractéristique', 'w', `w_acT${n}`, z.w, 'mm', undefined, 1), figee('flèche limite', 'w_lim', `w_lim_T${n}`, z.w_lim, 'mm', 'L / n', 1));
      if (z.w_lim > 0) verifications.push({ nom: `Flèche, ${z.zone.nom}`, sollicitation: `w_acT${n}`, resistance: `w_lim_T${n}`, unite: 'mm', valeurSollicitation: z.w, valeurResistance: z.w_lim, decimales: 1, clause: 'L / n' });
      calcul.push({ titre: `Acier — ${z.zone.nom}`, lignes });
    });
  }

  return { cartouche, donnees, calcul, verifications };
}
