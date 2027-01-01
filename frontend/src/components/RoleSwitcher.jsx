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
    utilisateur = JSON.parse(localStorage.getItem("utilisateur") || "null");
  } catch {
    utilisateur = null;
  }

  const roles = utilisateur?.roles || [];
  const espacesDisponibles = espaces.filter((espace) =>
    roles.includes(espace.role)
  );

  if (espacesDisponibles.length <= 1) {
    return null;
  }

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "6px" }}>
      <small style={{ fontWeight: 700 }}>Changer d’espace</small>

      {espacesDisponibles.map((espace) => (
        <button
          key={espace.role}
          type="button"
          onClick={() => navigate(espace.path)}
          style={{
            width: "100%",
            padding: "8px 10px",
            borderRadius: "7px",
            border: "1px solid #d1d5db",
            background: "#ffffff",
            color: "#1f2937",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          {espace.label}
        </button>
      ))}
    </div>
  );
}
