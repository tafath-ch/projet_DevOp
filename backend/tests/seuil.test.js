const { calculerStatutSeuil, compterAbsences, pireStatut } = require('../services/seuil');

describe('calculerStatutSeuil', () => {
    test('NORMAL sous 80 % du seuil', () => {
        expect(calculerStatutSeuil(3, 5)).toBe('NORMAL');
    });

    test('ATTENTION à partir de 80 % du seuil', () => {
        expect(calculerStatutSeuil(4, 5)).toBe('ATTENTION');
        expect(calculerStatutSeuil(5, 5)).toBe('ATTENTION');
    });

    test('DEPASSE au-delà du seuil', () => {
        expect(calculerStatutSeuil(6, 5)).toBe('DEPASSE');
    });

    test('NON_DEFINI sans seuil valide', () => {
        expect(calculerStatutSeuil(3, null)).toBe('NON_DEFINI');
        expect(calculerStatutSeuil(3, 0)).toBe('NON_DEFINI');
    });
});

describe('compterAbsences', () => {
    const absence = (id, statut, moduleId) => ({ _id: id, statut, seanceId: { moduleId } });

    test('exclut les retards et les absences justifiées du compteur', () => {
        const absences = [
            absence('a1', 'ABSENT', 'm1'),
            absence('a2', 'ABSENT', 'm1'),
            absence('a3', 'ABSENT', 'm1'), // justificatif accepté
            absence('a4', 'JUSTIFIE', 'm1'),
            absence('a5', 'RETARD', 'm2')
        ];

        const resultat = compterAbsences(absences, ['a3']);

        expect(resultat.get('m1')).toEqual({
            absencesNonJustifiees: 2,
            absencesJustifiees: 2,
            retards: 0
        });
        expect(resultat.get('m2')).toEqual({
            absencesNonJustifiees: 0,
            absencesJustifiees: 0,
            retards: 1
        });
    });

    test('ignore une absence dont la séance est introuvable', () => {
        const resultat = compterAbsences([{ _id: 'a1', statut: 'ABSENT', seanceId: null }], []);
        expect(resultat.size).toBe(0);
    });
});

describe('pireStatut', () => {
    test('renvoie le statut le plus grave', () => {
        expect(pireStatut(['NORMAL', 'DEPASSE', 'ATTENTION'])).toBe('DEPASSE');
        expect(pireStatut(['NORMAL', 'ATTENTION'])).toBe('ATTENTION');
    });

    test('NORMAL quand il n’y a aucun module', () => {
        expect(pireStatut([])).toBe('NORMAL');
    });
});