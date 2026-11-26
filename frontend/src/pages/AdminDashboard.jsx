
import React from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
    const navigate = useNavigate();

    const utilisateur = JSON.parse(
        localStorage.getItem("utilisateur") || "null"
    );

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("utilisateur");
        navigate("/");
    };

    return (
        <div className="admin-dashboard">
            <header>
                <h1>Espace Administrateur</h1>
                <button onClick={handleLogout}>
                    Déconnexion
                </button>
            </header>

            <main>
                <h2>
                    Bienvenue {utilisateur?.prenom} {utilisateur?.nom}
                </h2>

                <p>Gestion des absences et du conseil de discipline</p>

                <section>
                    <h3>Administration</h3>
                    <p>Gestion des utilisateurs et de leurs rôles.</p>
                </section>

                <section>
                    <h3>Gestion des comptes</h3>
                    <p>Cette fonctionnalité sera développée dans la prochaine étape.</p>
                </section>
            </main>
        </div>
    );
}

export default AdminDashboard;

