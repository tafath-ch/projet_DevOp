import { useEffect, useRef, useState } from 'react';
import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  getMyPhotoUrl,
  uploadMyPhoto,
  deleteMyPhoto,
} from '../../services/studentApi';
import './StudentProfile.css';

const TYPES_ACCEPTES = ['image/jpeg', 'image/png'];
const TAILLE_MAX = 2 * 1024 * 1024; // 2 Mo

const ONGLETS = [
  ['infos', 'Informations'],
  ['contact', 'Coordonnées'],
  ['securite', 'Sécurité'],
];

function initiales(profile) {
  const prenom = (profile.prenom || '').trim();
  const nom = (profile.nom || '').trim();
  return ((prenom[0] || '') + (nom[0] || '')).toUpperCase() || '?';
}

// Jauge indicative : la règle appliquée par le serveur reste 8 caractères minimum dont un chiffre
function forceMotDePasse(mdp) {
  if (!mdp) return { score: 0, label: '', classe: '' };
  let score = 0;
  if (mdp.length >= 8) score += 1;
  if (/\d/.test(mdp)) score += 1;
  if (/[A-Z]/.test(mdp) && /[a-z]/.test(mdp)) score += 1;
  if (/[^A-Za-z0-9]/.test(mdp) || mdp.length >= 12) score += 1;
  const labels = ['Très faible', 'Faible', 'Moyen', 'Bon', 'Fort'];
  const classe = score <= 1 ? 'weak' : score === 2 ? 'mid' : 'strong';
  return { score, label: labels[score], classe };
}

function PasswordField({ id, label, value, onChange, autoComplete, error, children }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="sp-field">
      <label htmlFor={id}>{label}</label>
      <div className="sp-pwd">
        <input
          id={id}
          className="sp-input"
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
        />
        <button
          type="button"
          className="sp-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {visible ? 'Masquer' : 'Afficher'}
        </button>
      </div>
      {children}
      {error && <div className="sp-error">{error}</div>}
    </div>
  );
}

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [onglet, setOnglet] = useState('infos');

  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoMessage, setPhotoMessage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const [telephone, setTelephone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [phoneOk, setPhoneOk] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdOk, setPwdOk] = useState(false);

  useEffect(() => {
    getMyProfile()
      .then((p) => {
        setProfile(p);
        setTelephone(p.telephone || '');
      })
      .catch((err) => setLoadError(err.message));
  }, []);

  useEffect(() => {
    let actif = true;
    getMyPhotoUrl()
      .then((url) => {
        if (actif) setPhotoUrl(url);
        else if (url) URL.revokeObjectURL(url);
      })
      .catch(() => {});
    return () => {
      actif = false;
    };
  }, []);

  // Libère la mémoire de l'ancienne photo quand elle change ou quand on quitte la page
  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  async function handlePhotoChange(e) {
    const fichier = e.target.files[0];
    e.target.value = '';
    if (!fichier) return;

    if (!TYPES_ACCEPTES.includes(fichier.type)) {
      setPhotoMessage({ type: 'danger', text: 'Format accepté : JPG ou PNG.' });
      return;
    }
    if (fichier.size > TAILLE_MAX) {
      setPhotoMessage({ type: 'danger', text: 'Photo trop volumineuse (2 Mo maximum).' });
      return;
    }

    setUploading(true);
    setPhotoMessage(null);
    try {
      await uploadMyPhoto(fichier);
      window.dispatchEvent(new Event('student-photo-updated'));
      setPhotoUrl(URL.createObjectURL(fichier));
      setPhotoMessage({ type: 'success', text: 'Photo mise à jour.' });
    } catch (err) {
      setPhotoMessage({ type: 'danger', text: err.message });
    } finally {
      setUploading(false);
    }
  }

  async function handlePhotoDelete() {
    if (!window.confirm('Supprimer votre photo de profil ?')) return;
    setUploading(true);
    setPhotoMessage(null);
    try {
      await deleteMyPhoto();
      window.dispatchEvent(new Event('student-photo-updated'));
      setPhotoUrl(null);
      setPhotoMessage({ type: 'success', text: 'Photo supprimée.' });
    } catch (err) {
      setPhotoMessage({ type: 'danger', text: err.message });
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setPhoneOk(false);
    const numero = telephone.replace(/\s/g, '');
    if (!/^0[567][0-9]{8}$/.test(numero)) {
      setPhoneError('Le numéro doit contenir 10 chiffres et commencer par 05, 06 ou 07.');
      return;
    }
    setPhoneError('');
    try {
      await updateMyProfile({ telephone: numero });
      setPhoneOk(true);
    } catch (err) {
      setPhoneError(err.message);
    }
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

    try {
      await changeMyPassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
      setPwdOk(true);
    } catch (err) {
      setPwdErrors({ current: err.message });
    }
  }

  if (loadError) return <div className="alert danger">{loadError}</div>;
  if (!profile) return <p>Chargement...</p>;

  const force = forceMotDePasse(newPassword);

  return (
    <div className="sp">
      <h1>Mon profil</h1>

      <section className="sp-card">
        <div className="sp-banner" />
        <div className="sp-head">
          <div className="sp-avatar-wrap">
            <div className="sp-avatar">
              {photoUrl ? (
                <img src={photoUrl} alt={`Photo de ${profile.prenom} ${profile.nom}`} />
              ) : (
                <span>{initiales(profile)}</span>
              )}
            </div>
            <button
              type="button"
              className="sp-camera"
              onClick={() => fileRef.current.click()}
              disabled={uploading}
              aria-label={photoUrl ? 'Changer la photo' : 'Ajouter une photo'}
              title={photoUrl ? 'Changer la photo' : 'Ajouter une photo'}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={handlePhotoChange} />
          </div>

          <div className="sp-id">
            <h2>{profile.prenom} {profile.nom}</h2>
            <p className="sp-role">Étudiant{profile.niveau ? ` · ${profile.niveau}` : ''}</p>
            <p className="sp-email">{profile.email}</p>
            <div className="sp-badges">
              {profile.matricule && <span className="sp-badge">Matricule {profile.matricule}</span>}
              {profile.groupe && <span className="sp-badge">Groupe {profile.groupe}</span>}
              {profile.filiere && <span className="sp-badge">{profile.filiere}</span>}
            </div>

            <div className="sp-actions">
              <button type="button" className="sp-btn" onClick={() => fileRef.current.click()} disabled={uploading}>
                {uploading ? 'Envoi...' : photoUrl ? 'Changer la photo' : 'Ajouter une photo'}
              </button>
              {photoUrl && (
                <button type="button" className="sp-btn secondary" onClick={handlePhotoDelete} disabled={uploading}>
                  Supprimer la photo
                </button>
              )}
              <span className="sp-hint">JPG ou PNG · 2 Mo maximum</span>
            </div>
            {photoMessage && (
              <div className={`sp-alert ${photoMessage.type}`} role="status">{photoMessage.text}</div>
            )}
          </div>
        </div>
      </section>

      <section className="sp-card">
        <div className="sp-tabs" role="tablist" aria-label="Sections du profil">
          {ONGLETS.map(([cle, libelle]) => (
            <button
              key={cle}
              type="button"
              role="tab"
              className="sp-tab"
              aria-selected={onglet === cle}
              onClick={() => setOnglet(cle)}
            >
              {libelle}
            </button>
          ))}
        </div>

        <div className="sp-panel" role="tabpanel">
          {onglet === 'infos' && (
            <>
              <h3>Informations personnelles</h3>
              <dl className="sp-info">
                <div><dt>Nom</dt><dd>{profile.nom}</dd></div>
                <div><dt>Prénom</dt><dd>{profile.prenom}</dd></div>
                <div><dt>Adresse e-mail</dt><dd>{profile.email}</dd></div>
                <div><dt>Matricule</dt><dd>{profile.matricule || '—'}</dd></div>
                <div><dt>Filière</dt><dd>{profile.filiere || '—'}</dd></div>
                <div><dt>Niveau</dt><dd>{profile.niveau || '—'}</dd></div>
                <div><dt>Groupe</dt><dd>{profile.groupe || '—'}</dd></div>
              </dl>
              <p className="sp-note">Ces informations sont gérées par la scolarité.</p>
            </>
          )}

          {onglet === 'contact' && (
            <form className="sp-form" onSubmit={handleSaveProfile} noValidate>
              <h3>Coordonnées</h3>
              <div className="sp-field">
                <label htmlFor="mail">Adresse e-mail</label>
                <input id="mail" className="sp-input" value={profile.email} readOnly />
              </div>
              <div className="sp-field">
                <label htmlFor="tel">Téléphone</label>
                <input
                  id="tel"
                  className="sp-input"
                  inputMode="tel"
                  placeholder="0555 00 00 00"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                />
                {phoneError && <div className="sp-error">{phoneError}</div>}
              </div>
              {phoneOk && <div className="sp-alert success" role="status">Coordonnées mises à jour.</div>}
              <button className="sp-btn" type="submit" style={{ marginTop: 8 }}>Enregistrer</button>
            </form>
          )}

          {onglet === 'securite' && (
            <form className="sp-form" onSubmit={handleChangePassword} noValidate>
              <h3>Changer le mot de passe</h3>
              <PasswordField
                id="cur"
                label="Mot de passe actuel"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                error={pwdErrors.current}
              />
              <PasswordField
                id="new"
                label="Nouveau mot de passe"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                error={pwdErrors.next}
              >
                {newPassword && (
                  <>
                    <div className="sp-meter">
                      <div className={`sp-meter-bar ${force.classe}`} style={{ width: `${(force.score / 4) * 100}%` }} />
                    </div>
                    <div className="sp-meter-label">Solidité : {force.label}</div>
                  </>
                )}
              </PasswordField>
              <PasswordField
                id="conf"
                label="Confirmer le nouveau mot de passe"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                error={pwdErrors.confirm}
              />
              {pwdOk && <div className="sp-alert success" role="status">Mot de passe modifié.</div>}
              <button className="sp-btn" type="submit" style={{ marginTop: 8 }}>Modifier le mot de passe</button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}