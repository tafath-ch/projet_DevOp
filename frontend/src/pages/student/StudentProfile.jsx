import { useEffect, useState } from 'react';
import { getMyProfile, updateMyProfile, changeMyPassword } from '../../services/studentApi';

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [telephone, setTelephone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [phoneOk, setPhoneOk] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdOk, setPwdOk] = useState(false);

  useEffect(() => {
    getMyProfile().then((p) => {
      setProfile(p);
      setTelephone(p.telephone);
    });
  }, []);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setPhoneOk(false);
    if (!/^0[567][0-9]{8}$/.test(telephone.replace(/\s/g, ""))) {
      setPhoneError('Le numéro doit contenir 10 chiffres et commencer par 05, 06 ou 07.');
      return;
    }
    setPhoneError('');
    await updateMyProfile({ telephone: telephone.replace(/\s/g, "") });
    setPhoneOk(true);
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwdOk(false);
    const errs = {};
    if (!currentPassword) errs.current = 'Mot de passe actuel obligatoire.';
    if (newPassword.length < 8 || !/\d/.test(newPassword)) {
      errs.next = 'Minimum 8 caractères dont un chiffre.';
    }
    if (newPassword !== confirm) errs.confirm = 'Les mots de passe ne correspondent pas.';
    setPwdErrors(errs);
    if (Object.keys(errs).length > 0) return;

    await changeMyPassword({ currentPassword, newPassword });
    setCurrentPassword('');
    setNewPassword('');
    setConfirm('');
    setPwdOk(true);
  }

  if (!profile) return <p>Chargement...</p>;

  return (
    <div>
      <h1>Mon profil</h1>

      <div className="card" style={{ marginBottom: 24, maxWidth: 560 }}>
        <h3>Informations personnelles</h3>
        <dl className="profile-grid">
          <dt>Nom</dt><dd>{profile.nom}</dd>
          <dt>Prénom</dt><dd>{profile.prenom}</dd>
          <dt>Email</dt><dd>{profile.email}</dd>
          <dt>Matricule</dt><dd>{profile.matricule}</dd>
          <dt>Filière</dt><dd>{profile.filiere}</dd>
          <dt>Niveau</dt><dd>{profile.niveau}</dd>
          <dt>Groupe</dt><dd>{profile.groupe}</dd>
        </dl>
        <p className="muted">Ces informations sont gérées par la scolarité.</p>
      </div>

      <form className="form" style={{ marginBottom: 24 }} onSubmit={handleSaveProfile} noValidate>
        <h3>Coordonnées</h3>
        <label htmlFor="tel">Téléphone</label>
        <input id="tel" className="text-input" value={telephone} onChange={(e) => setTelephone(e.target.value)} />
        {phoneError && <div className="error">{phoneError}</div>}
        {phoneOk && <div className="alert success" style={{ marginTop: 12 }}>Profil mis à jour.</div>}
        <div style={{ marginTop: 16 }}><button className="btn" type="submit">Enregistrer</button></div>
      </form>

      <form className="form" onSubmit={handleChangePassword} noValidate>
        <h3>Changer le mot de passe</h3>
        <label htmlFor="cur">Mot de passe actuel</label>
        <input id="cur" type="password" className="text-input" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        {pwdErrors.current && <div className="error">{pwdErrors.current}</div>}

        <label htmlFor="new">Nouveau mot de passe</label>
        <input id="new" type="password" className="text-input" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        {pwdErrors.next && <div className="error">{pwdErrors.next}</div>}

        <label htmlFor="conf">Confirmer le nouveau mot de passe</label>
        <input id="conf" type="password" className="text-input" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {pwdErrors.confirm && <div className="error">{pwdErrors.confirm}</div>}

        {pwdOk && <div className="alert success" style={{ marginTop: 12 }}>Mot de passe modifié.</div>}
        <div style={{ marginTop: 16 }}><button className="btn" type="submit">Modifier le mot de passe</button></div>
      </form>
    </div>
  );
}
