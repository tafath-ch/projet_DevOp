

import { useNavigate } from "react-router-dom";

const espaces = [
  { role: "ADMIN", label: "Administrateur", path: "/admin" },
  { role: "RESPONSABLE_DEPARTEMENT", label: "Responsable de département", path: "/responsable" },
  { role: "PERSONNEL_ADMINISTRATIF", label: "Personnel administratif", path: "/personneladm" },
  { role: "ENSEIGNANT", label: "Enseignant", path: "/enseignant" },
  { role: "ETUDIANT", label: "Étudiant", path: "/student" },
];

export default function RoleSwitcher() {
  const navigate = useNavigate();

  let utilisateur = null;

  try {
    utilisateur = JSON.parse(
      localStorage.getItem("utilisateur") || "null"
    );
  } catch {
    utilisateur = null;
  }

  const roles = utilisateur?.roles || [];

  const espacesDisponibles = espaces.filter((espace) =>
    roles.includes(espace.role)
  );

  if (espacesDisponibles.length <= 1) return null;

  return (
    <div className="role-switcher">
      <small className="role-switcher-title">
        Changer d’espace
      </small>

      <div className="role-switcher-list">
        {espacesDisponibles.map((espace) => (
          <button
            key={espace.role}
            type="button"
            className="role-switcher-btn"
            onClick={() => navigate(espace.path)}
          >
            {espace.label}
          </button>
        ))}
      </div>
    </div>
  );
}
