const API = 'http://localhost:5000/api/student';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const response = await fetch(API + path, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: 'Bearer ' + token },
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    window.location.href = '/';
    throw new Error('Session expirée.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error((data && data.message) || 'Erreur serveur.');
  }
  return data;
}

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const getMyAbsences = () => request('/absences');

export function submitJustification(id, { reason, file }) {
  const form = new FormData();
  form.append('motif', reason);
  form.append('fichier', file);
  return request('/absences/' + id + '/justification', { method: 'POST', body: form });
}

export const getMyNotifications = () => request('/notifications');

export const getMyDiscipline = () => request('/discipline');

export const submitAppeal = (text) =>
  request('/discipline/appeal', json('POST', { texte: text }));

export const getMyProfile = () => request('/profile');

export const updateMyProfile = ({ telephone }) =>
  request('/profile', json('PUT', { telephone }));

export const changeMyPassword = ({ currentPassword, newPassword }) =>
  request('/password', json('PUT', { currentPassword, newPassword }));

export const getMySummary = () => request('/summary');

// Photo de profil : la photo est protégée, on la récupère avec le token puis on l'affiche
export async function getMyPhotoUrl() {
  const token = localStorage.getItem('token');
  const response = await fetch(API + '/profile/photo', {
    headers: { Authorization: 'Bearer ' + token },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Impossible de charger la photo.');
  return URL.createObjectURL(await response.blob());
}

export function uploadMyPhoto(file) {
  const form = new FormData();
  form.append('photo', file);
  return request('/profile/photo', { method: 'PUT', body: form });
}

export const deleteMyPhoto = () => request('/profile/photo', { method: 'DELETE' });
