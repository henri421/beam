/**
 * Textes des infobulles d'aide des champs (aedificium-ui, `brancherAides`). PUR.
 *
 * Cle : le `data-champ` (ou `data-role`) d'un champ de la page. Texte [francais, anglais],
 * lu au rendu dans la langue courante. Une clause n'est citee que si elle est sure.
 */

import { langueCourante } from 'aedificium-ui';

const AIDES: Record<string, [string, string]> = {
  // --- Poutre ---
  longueur: ['Longueur totale de la poutre, de l’extrémité gauche à l’extrémité droite. Les abscisses des appuis et des charges se comptent depuis l’extrémité gauche.', 'Total length of the beam, from the left end to the right end. The positions of supports and loads are measured from the left end.'],
  E: ['Module d’élasticité de la poutre, en MPa : environ 30 000 à 35 000 MPa pour un béton courant, 210 000 pour l’acier. Ignoré si la poutre est vérifiée en acier.', 'Modulus of elasticity of the beam, in MPa: about 30000 to 35000 MPa for usual concrete, 210000 for steel. Ignored when the beam is checked as steel.'],
  I: ['Moment quadratique de la section, en cm⁴. Pour un rectangle de largeur b et de hauteur h, en cm : I = b h³ / 12. Ignoré si la poutre est vérifiée en acier.', 'Second moment of area of the section, in cm⁴. For a rectangle of width b and height h, in cm: I = b h³ / 12. Ignored when the beam is checked as steel.'],
  // --- Combinaisons EN 1990 ---
  'comb.formule': ['(6.10) : une combinaison unique, avec γ<sub>G,sup</sub> sur les actions permanentes défavorables. (6.10a) et (6.10b) : les deux sont calculées et la plus défavorable est retenue ; la seconde applique ξ aux actions permanentes.', '(6.10): a single combination, with γ<sub>G,sup</sub> on the unfavourable permanent actions. (6.10a) and (6.10b): both are computed and the more unfavourable result is kept; the second applies ξ to the permanent actions.'],
  'comb.psi0': ['Coefficient ψ<sub>0</sub> de la charge variable Q, pour la combinaison ELU (6.10a). Catégorie A (habitation) : 0,7 (EN 1990 tableau A1.1).', 'Factor ψ<sub>0</sub> of the variable load Q, for the ULS combination (6.10a). Category A (residential): 0.7 (EN 1990 table A1.1).'],
  'comb.psi1': ['Coefficient ψ<sub>1</sub> de Q, pour la combinaison fréquente (ELS). Catégorie A : 0,5.', 'Factor ψ<sub>1</sub> of Q, for the frequent combination (SLS). Category A: 0.5.'],
  'comb.psi2': ['Coefficient ψ<sub>2</sub> de Q, pour la combinaison quasi permanente (ELS). Catégorie A : 0,3.', 'Factor ψ<sub>2</sub> of Q, for the quasi-permanent combination (SLS). Category A: 0.3.'],
  'comb.gamma_T': ['Coefficient partiel appliqué aux tassements d’appui à l’ELU, selon le mode d’analyse. Valeur 1 par défaut ; voir EN 1992-1-1 §2.3.1.3.', 'Partial factor applied to support settlements at ULS, depending on the analysis mode. Value 1 by default; see EN 1992-1-1 §2.3.1.3.'],
  // --- Annexe nationale et coefficients ---
  'comb.annexe': ['Jeu de coefficients nationaux : valeurs recommandées de l’Eurocode, ou annexe du Luxembourg (AN-LU:2020, à vérifier). Les coefficients changés à la main sont marqués imposés.', 'Set of national factors: recommended Eurocode values, or the Luxembourg annex (AN-LU:2020, to be checked). Factors changed by hand are marked as set by the user.'],
  'coef.gamma_G_sup': ['Coefficient partiel des actions permanentes défavorables : 1,35 en valeur recommandée (EN 1990 tableau A1.2(B)).', 'Partial factor for unfavourable permanent actions: 1.35 as recommended (EN 1990 table A1.2(B)).'],
  'coef.gamma_G_inf': ['Coefficient partiel des actions permanentes favorables : 1 en valeur recommandée (EN 1990 tableau A1.2(B)).', 'Partial factor for favourable permanent actions: 1 as recommended (EN 1990 table A1.2(B)).'],
  'coef.gamma_Q': ['Coefficient partiel des actions variables défavorables : 1,5 en valeur recommandée (EN 1990 tableau A1.2(B)).', 'Partial factor for unfavourable variable actions: 1.5 as recommended (EN 1990 table A1.2(B)).'],
  'coef.xi': ['Facteur de réduction ξ des actions permanentes défavorables dans l’expression (6.10b) : 0,85 en valeur recommandée.', 'Reduction factor ξ on unfavourable permanent actions in expression (6.10b): 0.85 as recommended.'],
  'coef.gamma_C': ['Coefficient partiel du béton : 1,5 en valeur recommandée (EN 1992-1-1 tableau 2.1N).', 'Partial factor for concrete: 1.5 as recommended (EN 1992-1-1 table 2.1N).'],
  'coef.gamma_S': ['Coefficient partiel des aciers d’armature : 1,15 en valeur recommandée (EN 1992-1-1 tableau 2.1N).', 'Partial factor for reinforcing steel: 1.15 as recommended (EN 1992-1-1 table 2.1N).'],
  'coef.alpha_cc': ['Coefficient d’effet à long terme sur la résistance en compression du béton (EN 1992-1-1 §3.1.6(1)P) : 1 en valeur recommandée.', 'Long-term effect factor on the compressive strength of concrete (EN 1992-1-1 §3.1.6(1)P): 1 as recommended.'],
  'coef.alpha_ct': ['Coefficient d’effet à long terme sur la résistance en traction du béton (EN 1992-1-1 §3.1.6(2)P) : 1 en valeur recommandée.', 'Long-term effect factor on the tensile strength of concrete (EN 1992-1-1 §3.1.6(2)P): 1 as recommended.'],
  'coef.k1': ['Coefficient k<sub>1</sub> de la règle de redistribution : δ ≥ k<sub>1</sub> + k<sub>2</sub> x<sub>u</sub>/d (EN 1992-1-1 §5.5(4)). Valeur recommandée : 0,44.', 'Coefficient k<sub>1</sub> of the redistribution rule: δ ≥ k<sub>1</sub> + k<sub>2</sub> x<sub>u</sub>/d (EN 1992-1-1 §5.5(4)). Recommended value: 0.44.'],
  'coef.facteur_k2': ['Facteur de k<sub>2</sub> : 1,25 (0,6 + 1,4 × 10<sup>−3</sup> / ε<sub>cu2</sub>) dans la règle de redistribution (§5.5(4)), ε<sub>cu2</sub> étant la déformation ultime du béton.', 'Factor of k<sub>2</sub>: 1.25 (0.6 + 1.4 × 10<sup>−3</sup> / ε<sub>cu2</sub>) in the redistribution rule (§5.5(4)), ε<sub>cu2</sub> being the ultimate concrete strain.'],
  'coef.k3': ['Coefficient k<sub>3</sub> de la même règle, pour les bétons au-delà de C50/60 : 0,54 en valeur recommandée (§5.5(4)).', 'Coefficient k<sub>3</sub> of the same rule, for concrete above C50/60: 0.54 as recommended (§5.5(4)).'],
  'coef.facteur_k4': ['Facteur de k<sub>4</sub> : 1,25 (0,6 + 1,4 × 10<sup>−3</sup> / ε<sub>cu2</sub>), pour les bétons au-delà de C50/60 (§5.5(4)).', 'Factor of k<sub>4</sub>: 1.25 (0.6 + 1.4 × 10<sup>−3</sup> / ε<sub>cu2</sub>), for concrete above C50/60 (§5.5(4)).'],
  'coef.k5': ['Coefficient k<sub>5</sub> de la norme pour la redistribution (§5.5(4)) : 0,7 en valeur recommandée.', 'Coefficient k<sub>5</sub> of the standard for redistribution (§5.5(4)): 0.7 as recommended.'],
  'coef.k6': ['Coefficient k<sub>6</sub> de la norme pour la redistribution (§5.5(4)) : 0,8 en valeur recommandée.', 'Coefficient k<sub>6</sub> of the standard for redistribution (§5.5(4)): 0.8 as recommended.'],
  'coef.beta_1': ['Fraction du moment en travée reprise par un appui d’extrémité monolithique (§9.2.1.2(1)) : 0,15 en valeur recommandée.', 'Fraction of the span moment taken at a monolithic end support (§9.2.1.2(1)): 0.15 as recommended.'],
  'coef.s_l_max': ['Espacement maximal des armatures, en fraction de la hauteur utile d : 0,75 en valeur recommandée (§9.2.2(6)).', 'Maximum bar spacing, as a fraction of the effective depth d: 0.75 as recommended (§9.2.2(6)).'],
  // --- Béton armé ---
  'ba.actif': ['Ajoute le dimensionnement en béton armé à l’ELU : aciers nécessaires, résistance des aciers choisis et épure d’arrêt.', 'Adds the reinforced concrete design at ULS: required steel, resistance of the chosen bars and curtailment diagram.'],
  'ba.forme': ['Rectangulaire : section pleine de largeur b<sub>w</sub>. En T : table de compression de largeur b<sub>eff</sub> et d’épaisseur h<sub>f</sub>, quand une dalle travaille avec la poutre.', 'Rectangular: solid section of width b<sub>w</sub>. T: compression flange of width b<sub>eff</sub> and thickness h<sub>f</sub>, when a slab acts with the beam.'],
  'ba.b_w': ['Largeur de l’âme, ou de la section rectangulaire, en mm. Ordre de grandeur : 200 à 400 mm pour une poutre courante.', 'Web width, or width of the rectangular section, in mm. Order of magnitude: 200 to 400 mm for a usual beam.'],
  'ba.h': ['Hauteur totale de la section, en mm. Pour une poutre continue courante, de l’ordre de 1/12 à 1/20 de la portée.', 'Total height of the section, in mm. For a usual continuous beam, about 1/12 to 1/20 of the span.'],
  'ba.b_eff': ['Largeur efficace de la table de compression, en mm (section en T seulement). Elle dépend de l’espacement des âmes et de la distance entre points de moment nul.', 'Effective width of the compression flange, in mm (T section only). It depends on the spacing of the webs and on the distance between zero-moment points.'],
  'ba.h_f': ['Épaisseur de la table de compression, en mm (section en T seulement) : souvent l’épaisseur de la dalle, 100 à 200 mm.', 'Thickness of the compression flange, in mm (T section only): often the slab thickness, 100 to 200 mm.'],
  'ba.fck': ['Résistance caractéristique du béton en compression à 28 jours, en MPa. Classe courante : C25/30 (f<sub>ck</sub> = 25 MPa).', 'Characteristic compressive strength of the concrete at 28 days, in MPa. Usual class: C25/30 (f<sub>ck</sub> = 25 MPa).'],
  'ba.fyk': ['Limite d’élasticité caractéristique des aciers d’armature, en MPa. 500 MPa pour les aciers courants.', 'Characteristic yield strength of the reinforcing steel, in MPa. 500 MPa for usual bars.'],
  'ba.classe': ['Classe de ductilité des aciers : elle borne la redistribution des moments admise sur les appuis. Classe B pour les aciers courants.', 'Ductility class of the reinforcing steel: it limits the moment redistribution allowed at the supports. Class B for usual bars.'],
  'ba.a_inf': ['Distance de la fibre tendue à l’axe des aciers bas, en mm : enrobage, cadres et demi-diamètre de la barre. Ordre de grandeur : 40 à 60 mm.', 'Distance from the extreme tension fiber to the axis of the bottom bars, in mm: cover, links and half the bar diameter. Order of magnitude: 40 to 60 mm.'],
  'ba.a_sup': ['Distance de la fibre tendue sur appui (face supérieure) à l’axe des aciers hauts, en mm : enrobage, cadres et demi-diamètre. Ordre de grandeur : 40 à 60 mm.', 'Distance from the tension fiber over the support (top face) to the axis of the top bars, in mm: cover, links and half the bar diameter. Order of magnitude: 40 to 60 mm.'],
  'ba.cotTheta': ['Cotangente de l’angle des bielles de béton pour l’effort tranchant, entre 1 et 2,5. Plus elle est grande, moins il faut de cadres. Valeur de départ : 2,5.', 'Cotangent of the angle of the concrete struts for shear, between 1 and 2.5. The larger it is, the fewer links are needed. Starting value: 2.5.'],
  'ba.cadre_phi': ['Diamètre des cadres, en mm, par exemple 8 ou 10.', 'Diameter of the links, in mm, for example 8 or 10.'],
  'ba.cadre_brins': ['Nombre de brins de cadres : 2 pour un cadre seul, 4 avec un étrier intermédiaire.', 'Number of legs of the links: 2 for a single link, 4 with an intermediate stirrup.'],
  'ba.cadre_s': ['Espacement longitudinal des cadres, en mm. Plus il est petit, plus la résistance à l’effort tranchant est grande.', 'Longitudinal spacing of the links, in mm. The smaller it is, the greater the shear resistance.'],
  'ba.largeurAppui': ['Largeur de chaque appui, en mm. Les efforts tranchants sont pris à une distance du nu de l’appui égale à la hauteur utile.', 'Width of each support, in mm. Shear forces are taken at the distance d from the face of the support, d being the effective depth.'],
  'ba.monolithique': ['Cochez si l’appui d’extrémité est monolithique avec la poutre : des aciers supérieurs sont alors dimensionnés pour β<sub>1</sub> fois le moment en travée (§9.2.1.2(1)).', 'Check if the end support is monolithic with the beam: top bars are then designed for β<sub>1</sub> times the span moment (§9.2.1.2(1)).'],
  'ba.montage': ['Aciers hauts continus sur toute la poutre, pour tenir les cadres au montage. Écrire 2HA12 par exemple ; vide : aucun.', 'Continuous top bars along the whole beam, to hold the links during assembly. Write 2HA12 for example; empty: none.'],
  // --- Acier ---
  'acier.actif': ['Ajoute la vérification de la poutre en profil d’acier : résistance, déversement et flèche, selon l’EN 1993-1-1.', 'Adds the check of the steel beam: resistance, lateral-torsional buckling and deflection, to EN 1993-1-1.'],
  'acier.profil': ['Profil en I laminé du catalogue, par exemple IPE 300. Il fixe les caractéristiques de section, I<sub>y</sub> et le poids propre.', 'Rolled I-section from the catalogue, for example IPE 300. It sets the section properties, I<sub>y</sub> and the self-weight.'],
  'acier.nuance': ['Nuance de l’acier : le nombre est sa limite d’élasticité en MPa, pour les épaisseurs courantes. S235 est la plus répandue.', 'Steel grade: the number is its yield strength in MPa, for usual thicknesses. S235 is the most common.'],
  'acier.poidsPropre': ['Ajoute le poids du profil aux charges permanentes G, sur toute la longueur.', 'Adds the weight of the section to the permanent G loads over the whole length.'],
  'acier.empeche': ['Cochez si la membrure comprimée est maintenue en continu (dalle collaborante, solive) : le déversement est alors écarté.', 'Check if the compression flange is continuously restrained (composite slab, joist): lateral-torsional buckling is then ruled out.'],
  'acier.flecheLimite': ['Dénominateur n de la flèche admissible L / n. Valeur de départ : 300 ; souvent 250 à 500 selon l’usage.', 'Denominator n of the allowable deflection L / n. Starting value: 300; often 250 to 500 depending on use.'],
};

/** Texte de l'aide d'une cle, dans la langue courante ; `undefined` si la cle n'a pas d'aide. */
export function aide(cle: string): string | undefined {
  const a = AIDES[cle];
  return a ? a[langueCourante() === 'en' ? 1 : 0] : undefined;
}

/** Toutes les cles qui ont une aide. */
export const CLES_AIDE: readonly string[] = Object.keys(AIDES);
