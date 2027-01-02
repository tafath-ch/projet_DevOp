 import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [voirMotDePasse, setVoirMotDePasse] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            motDePasse: password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de connexion.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "utilisateur",
        JSON.stringify(data.utilisateur)
      );

      setPassword("");

      const roles = data.utilisateur.roles;

      if (roles.includes("ADMIN")) {
        navigate("/admin");
      } else if (roles.includes("RESPONSABLE_DEPARTEMENT")) {
        navigate("/responsable");
      } else if (roles.includes("PERSONNEL_ADMINISTRATIF")) {
        navigate("/personneladm");
      } else if (roles.includes("ENSEIGNANT")) {
        navigate("/enseignant");
      } else if (roles.includes("ETUDIANT")) {
        navigate("/student");
      } else {
        setMessage(
          "Connexion réussie ! Bienvenue " +
          data.utilisateur.prenom +
          " ! Votre espace sera disponible prochainement."
        );
      }

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-header">
          <img
            src="/images/logo-universite.png"
            alt="Logo de l'université"
            className="university-logo"
          />

          <h1>UNIVERSITE A.MIRA-BEJAIA</h1>

          <h2>Gestion des absences et discipline</h2>

          <p>Connectez-vous à votre espace personnel</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">

          <div className="form-group">
            <label htmlFor="email">Adresse e-mail</label>
            <input
              type="email"
              id="email"
              placeholder="Entrez votre adresse e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* MOT DE PASSE AVEC ICONE OEIL */}
          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>

            <div style={{
              position: "relative",
              width: "100%"
            }}>
              <input
                type={voirMotDePasse ? "text" : "password"}
                id="password"
                placeholder="Entrez votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  paddingRight: "45px"
                }}
              />

              <button
                type="button"
                onClick={() => setVoirMotDePasse(!voirMotDePasse)}
                aria-label={
                  voirMotDePasse
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
                title={
                  voirMotDePasse
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "transparent",
                  padding: "4px",
                  color: "#25435e",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                {voirMotDePasse ? (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3 3.8" />
                    <path d="M6.2 6.2C3.5 8.1 2 12 2 12s3.5 7 10 7a10.8 10.8 0 0 0 4-.8" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Connexion en cours..." : "Se connecter"}
          </button>

          {message && (
            <p role="status" aria-live="polite">
              {message}
            </p>
          )}

        </form>

        <div className="login-footer">
          <p>Accès réservé aux utilisateurs autorisés.</p>
          <span>Université A. Mira - Béjaïa</span>
        </div>

      </div>
    </div>
  );
}

export default Login;
