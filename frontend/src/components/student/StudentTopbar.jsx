import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getMyNotifications, getMyPhotoUrl } from '../../services/studentApi';

const TITRES = [
  ['/student/absences', 'Mes absences'],
  ['/student/justify', 'Justifier une absence'],
  ['/student/notifications', 'Notifications'],
  ['/student/discipline', 'Conseil de discipline'],
  ['/student/profile', 'Mon profil'],
];

function titrePage(pathname) {
  const trouve = TITRES.find(([prefixe]) => pathname.startsWith(prefixe));
  return trouve ? trouve[1] : 'Tableau de bord';
}

function lireUtilisateur() {
  try {
    return JSON.parse(localStorage.getItem('utilisateur') || 'null');
  } catch {
    return null;
  }
}

function initiales(utilisateur) {
  if (!utilisateur) return '?';
  const prenom = (utilisateur.prenom || '').trim();
  const nom = (utilisateur.nom || '').trim();
  return ((prenom[0] || '') + (nom[0] || '')).toUpperCase() || '?';
}

function Icone({ children, taille = 20 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export default function StudentTopbar({ onToggleMenu }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const utilisateur = lireUtilisateur();

  const [menu, setMenu] = useState(null); // 'notifs' | 'user' | null
  const [photoUrl, setPhotoUrl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const zoneRef = useRef(null);
  const photoRef = useRef(null);

  const chargerPhoto = useCallback(() => {
    getMyPhotoUrl()
      .then((url) => {
        if (photoRef.current) URL.revokeObjectURL(photoRef.current);
        photoRef.current = url;
        setPhotoUrl(url);
      })
      .catch(() => {});
  }, []);

  const chargerNotifications = useCallback(() => {
    getMyNotifications()
      .then(setNotifications)
      .catch(() => {});
  }, []);

  // Photo : chargée une fois, rechargée quand le profil la modifie
  useEffect(() => {
    chargerPhoto();
    window.addEventListener('student-photo-updated', chargerPhoto);
    return () => window.removeEventListener('student-photo-updated', chargerPhoto);
  }, [chargerPhoto]);

  useEffect(() => {
    return () => {
      if (photoRef.current) URL.revokeObjectURL(photoRef.current);
    };
  }, []);

  // Notifications : à chaque changement de page, toutes les 30 s et quand la page Notifications les modifie
  useEffect(() => {
    chargerNotifications();
    const minuteur = setInterval(chargerNotifications, 30000);
    window.addEventListener('notifications-updated', chargerNotifications);
    return () => {
      clearInterval(minuteur);
      window.removeEventListener('notifications-updated', chargerNotifications);
    };
  }, [chargerNotifications, pathname]);

  // Ferme les menus au clic à l'extérieur ou avec la touche Échap
  useEffect(() => {
    function fermerSiExterieur(e) {
      if (zoneRef.current && !zoneRef.current.contains(e.target)) setMenu(null);
    }
    function fermerSiEchap(e) {
      if (e.key === 'Escape') setMenu(null);
    }
    document.addEventListener('mousedown', fermerSiExterieur);
    document.addEventListener('keydown', fermerSiEchap);
    return () => {
      document.removeEventListener('mousedown', fermerSiExterieur);
      document.removeEventListener('keydown', fermerSiEchap);
    };
  }, []);

  const nonLues = notifications.filter((n) => !n.lu).length;
  const recentes = notifications.slice(0, 5);
  const nomComplet = utilisateur
    ? `${utilisateur.prenom || ''} ${utilisateur.nom || ''}`.trim()
    : 'Étudiant';

  function basculer(nom) {
    setMenu((actuel) => (actuel === nom ? null : nom));
  }

  function deconnecter() {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    navigate('/', { replace: true });
  }

  return (
    <header className="tb">
      <div className="tb-left">
        <button type="button" className="tb-burger" onClick={onToggleMenu} aria-label="Ouvrir le menu de navigation">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      <nav className="tb-crumb" aria-label="Fil d'Ariane">
        <span className="tb-long">Université de Béjaïa</span>
        <span className="tb-long" aria-hidden="true">›</span>
        <span className="tb-long">Espace Étudiant</span>
        <span className="tb-long" aria-hidden="true">›</span>
        <strong>{titrePage(pathname)}</strong>
      </nav>
      </div>

      <div className="tb-actions" ref={zoneRef}>
        <div className="tb-wrap">
          <button
            type="button"
            className="tb-icon-btn"
            onClick={() => basculer('notifs')}
            aria-haspopup="true"
            aria-expanded={menu === 'notifs'}
            aria-label={nonLues > 0 ? `Notifications, ${nonLues} non lue(s)` : 'Notifications'}
          >
            <Icone>
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </Icone>
            {nonLues > 0 && <span className="tb-badge">{nonLues > 9 ? '9+' : nonLues}</span>}
          </button>

          {menu === 'notifs' && (
            <div className="tb-menu tb-menu-notifs">
              <div className="tb-menu-title">Notifications</div>
              {recentes.length === 0 && <p className="tb-empty">Aucune notification.</p>}
              <ul className="tb-notif-list">
                {recentes.map((n) => (
                  <li key={n.id} className={`tb-notif${n.lu ? '' : ' non-lue'}`}>
                    <span className={`tb-dot${n.type === 'alerte' ? ' alerte' : ''}`} aria-hidden="true" />
                    <div>
                      <strong>{n.titre}</strong>
                      <p>{n.message}</p>
                      <small>{new Date(n.date).toLocaleDateString('fr-FR')}</small>
                    </div>
                  </li>
                ))}
              </ul>
              <Link to="/student/notifications" className="tb-menu-link" onClick={() => setMenu(null)}>
                Voir toutes les notifications
              </Link>
            </div>
          )}
        </div>

        <div className="tb-wrap">
          <button
            type="button"
            className="tb-user"
            onClick={() => basculer('user')}
            aria-haspopup="true"
            aria-expanded={menu === 'user'}
            aria-label="Menu du compte"
          >
            <span className="tb-avatar">
              {photoUrl ? <img src={photoUrl} alt="" /> : initiales(utilisateur)}
            </span>
            <span className="tb-user-name">{nomComplet}</span>
            <Icone taille={16}>
              <polyline points="6 9 12 15 18 9" />
            </Icone>
          </button>

          {menu === 'user' && (
            <div className="tb-menu tb-menu-user">
              <div className="tb-menu-head">
                <span className="tb-avatar tb-avatar-lg">
                  {photoUrl ? <img src={photoUrl} alt="" /> : initiales(utilisateur)}
                </span>
                <div>
                  <strong>{nomComplet}</strong>
                  {utilisateur && utilisateur.email && <span>{utilisateur.email}</span>}
                  <span className="tb-role">Étudiant</span>
                </div>
              </div>

              <Link to="/student/profile" className="tb-item" onClick={() => setMenu(null)}>
                <Icone taille={18}>
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </Icone>
                Mon profil
              </Link>
              <button type="button" className="tb-item danger" onClick={deconnecter}>
                <Icone taille={18}>
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </Icone>
                Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}