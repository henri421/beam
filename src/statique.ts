/**
 * Point d'entree « statique » du paquet : modele, calcul elastique, combinaisons et enveloppes,
 * profil EN 1990, reactions par action. Aucune dependance aux moteurs de section (beton-ec2,
 * sections-ec3) : un outil qui ne veut que la statique (dalle-ec2) l'importe sans eux.
 */
export * from './modele';
export {
  calculerPoutre,
  decouperEnTravees,
  deplacement,
  effortTranchant,
  momentFlechissant,
  rotation,
  assemblerResultat,
  sommeDesCharges,
  abscissesDesNoeuds,
  type Extremum,
  type Point,
  type Reaction,
  type ReactionBrute,
  type ResultatPoutre,
  type Travee,
  type Troncon,
} from './calcul';
export { resoudre, MatriceSinguliere } from './algebre';
export * from './combinaisons';
export * from './norms/profil';
export * from './reactions-par-action';
