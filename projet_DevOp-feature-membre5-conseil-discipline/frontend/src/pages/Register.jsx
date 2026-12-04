
import React, { useState } from "react";

function Register() {
    const [form, setForm] = useState({
        nom: "",
        prenom: "",
        email: "",
        telephone: "",
        motDePasse: "",
        confirmation: ""
    });

    const [message, setMessage] = useState("");
    const [erreur, setErreur] = useState("");
    const [chargement, setChargement] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setErreur("");

        if (form.motDePasse !== form.confirmation) {
            setErreur("Les mots de passe ne correspondent pas.");
            return;
        }

        if (form.motDePasse.length < 8) {
            setErreur("Le mot de passe doit contenir au moins 8 caractères.");
            return;
        }

        try {
            setChargement(true);

            const response = await fetch("http://localhost:5000/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nom: form.nom,
                    prenom: form.prenom,
                    email: form.email,
                    telephone: form.telephone,
                    motDePasse: form.motDePasse
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Erreur lors de l'inscription.");
            }

            setMessage("Inscription réussie ! Vous pouvez maintenant vous connecter.");

            setForm({
                nom: "",
                prenom: "",
                email: "",
                telephone: "",
                motDePasse: "",
                confirmation: ""
            });
        } catch (error) {
            setErreur(error.message);
        } finally {
            setChargement(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h2>Créer un compte</h2>
                <p>Inscription étudiant</p>

                {message && <p style={{ color: "green" }}>{message}</p>}
                {erreur && <p style={{ color: "red" }}>{erreur}</p>}

                <form onSubmit={handleSubmit}>
                    <input
                        name="nom"
                        placeholder="Nom"
                        value={form.nom}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="prenom"
                        placeholder="Prénom"
                        value={form.prenom}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Adresse e-mail"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="telephone"
                        placeholder="Téléphone"
                        value={form.telephone}
                        onChange={handleChange}
                    />

                    <input
                        type="password"
                        name="motDePasse"
                        placeholder="Mot de passe (8 caractères minimum)"
                        value={form.motDePasse}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="confirmation"
                        placeholder="Confirmer le mot de passe"
                        value={form.confirmation}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={chargement}>
                        {chargement ? "Inscription..." : "S'inscrire"}
                    </button>
                </form>

                <p>
                    Déjà inscrit ?{" "}
                    <a href="/">Se connecter</a>
                </p>
            </div>
        </div>
    );
}

export default Register;
