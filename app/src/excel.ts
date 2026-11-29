/**
 * Classeur Excel du calcul courant (fiche 11.3). Module PUR : la description
 * vient du noyau (`classeurPoutre`), la mise en page d'aedificium-ui ; ici,
 * seulement le cartouche et la traduction des libelles du noyau.
 */

import { classeurDeCalcul, nomDeFichierXlsx, type ClasseurCalcul } from 'aedificium-ui';
import { classeurPoutre } from '../../src/index';
import { noteDuCalcul, type Calcul } from './sorties';
import { tr } from './textes';
import { VERSION_OUTIL } from './version';

export const TYPE_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Classeur traduit dans la langue courante (les libelles du noyau sont en francais). */
export function classeurDuCalcul(c: Calcul, infos: { titre: string; projet: string; element: string; date: string }): ClasseurCalcul {
  // Element par defaut et norme : ceux de la note de calcul.
  const note = noteDuCalcul(c, { projet: infos.projet, element: infos.element, date: infos.date }).cartouche;
  const cartouche = {
    titre: infos.titre,
    projet: infos.projet,
    element: infos.element.trim() === '' ? tr(note.element) : infos.element,
    outil: 'poutres-continues',
    version: VERSION_OUTIL,
    norme: note.norme,
    date: infos.date,
  };
  const x = classeurPoutre(c.poutre, c.direct, c.comb, c.profil, c.ba, c.acier, cartouche);
  const t = (s: string | undefined): string | undefined => (s === undefined ? s : tr(s));
  return {
    ...x,
    donnees: x.donnees.map((g) => ({
      titre: tr(g.titre),
      lignes: g.lignes.map((l) => ({ ...l, grandeur: tr(l.grandeur), source: t(l.source), valeur: typeof l.valeur === 'string' ? tr(l.valeur) : l.valeur })),
    })),
    calcul: x.calcul.map((g) => ({ titre: tr(g.titre), lignes: g.lignes.map((l) => ({ ...l, grandeur: tr(l.grandeur), clause: t(l.clause) })) })),
    verifications: x.verifications.map((v) => ({ ...v, nom: tr(v.nom), clause: t(v.clause) })),
  };
}

/** Octets et nom du fichier. */
export function fichierExcel(x: ClasseurCalcul): { nom: string; octets: Uint8Array } {
  return {
    nom: nomDeFichierXlsx('poutres-continues', x.cartouche.element, '', x.cartouche.date),
    octets: classeurDeCalcul(x),
  };
}
