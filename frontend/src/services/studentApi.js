const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export const SEUIL_ABSENCES = 5;

let absences = [
  { id: 1, date: '2026-11-03', module: 'DevOps', teacher: 'Pr. Benali', status: 'absent', justification: null },
  { id: 2, date: '2026-11-05', module: 'Réseaux', teacher: 'Pr. Khelifi', status: 'retard', justification: null },
  { id: 3, date: '2026-11-10', module: 'Base de données', teacher: 'Pr. Messaoudi', status: 'absent', justification: null },
  { id: 4, date: '2026-11-12', module: 'DevOps', teacher: 'Pr. Benali', status: 'justifié', justification: { reason: 'Certificat médical', state: 'acceptée' } },
  { id: 5, date: '2026-11-17', module: 'Génie logiciel', teacher: 'Pr. Hamdi', status: 'absent', justification: null },
  { id: 6, date: '2026-11-19', module: 'Réseaux', teacher: 'Pr. Khelifi', status: 'absent', justification: { reason: 'Décès familial', state: 'en attente' } },
];

let notifications = [
  { id: 1, date: '2026-11-19', type: 'alerte', message: 'Vous approchez du seuil d\'absences autorisé (5).' },
  { id: 2, date: '2026-11-12', type: 'info', message: 'Votre justificatif du 12/11 a été accepté.' },
];

let discipline = {
  dossier: { status: 'convoqué' },
  convocation: { date: '2026-12-02', time: '10:00', room: 'Salle B12', reason: 'Absences répétées non justifiées' },
  decision: null,
  appeal: null,
};

export async function getMyAbsences() {
  await delay(200);
  return absences.map((a) => ({ ...a }));
}

export async function submitJustification(id, { reason, fileName }) {
  await delay(300);
  absences = absences.map((a) =>
    a.id === id ? { ...a, justification: { reason, fileName, state: 'en attente' } } : a
  );
  return true;
}

export async function getMyNotifications() {
  await delay(200);
  return notifications.map((n) => ({ ...n }));
}

export async function getMyDiscipline() {
  await delay(200);
  return JSON.parse(JSON.stringify(discipline));
}

export async function submitAppeal(text) {
  await delay(300);
  discipline = { ...discipline, appeal: { text, date: new Date().toISOString().slice(0, 10), state: 'déposé' } };
  return true;
}

let phone = '0555 00 00 00';

export async function getMyProfile() {
  await delay(200);
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem('utilisateur') || '{}');
  } catch {
    stored = {};
  }
  return {
    nom: stored.nom || 'Test',
    prenom: stored.prenom || 'Étudiant',
    email: stored.email || 'etudiant@univ-bejaia.dz',
    matricule: '202631012345',
    filiere: 'Informatique',
    niveau: 'Licence 3',
    groupe: 'G2',
    telephone: phone,
  };
}

export async function updateMyProfile({ telephone }) {
  await delay(300);
  phone = telephone;
  return true;
}

export async function changeMyPassword({ currentPassword, newPassword }) {
  await delay(300);
  // Mock : le vrai changement sera fait par le backend (mot de passe haché)
  return Boolean(currentPassword && newPassword);
}
