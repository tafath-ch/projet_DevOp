 
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

      // Enregistrer le token et les informations utilisateur
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "utilisateur",
        JSON.stringify(data.utilisateur)
      );

      setPassword("");

      // Redirection selon le rôle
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

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              id="password"
              placeholder="Entrez votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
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
