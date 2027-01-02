import { useEffect, useState } from "react";

const API = "http://localhost:5000/api/personnel/alertes";

async function appel(url, method = "GET") {
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Erreur du serveur.");
  return data;
}

function PersonnelAlertes() {
  const [alertes, setAlertes] = useState([]);
  const [erreur, setErreur] = useState("");

  const charger = () =>
    appel(API).then(setAlertes).catch((e) => setErreur(e.message));

  useEffect(() => {
    charger();
  }, []);

  const lire = (id) =>
    appel(`${API}/${id}`, "PUT").then(charger).catch((e) => setErreur(e.message));

  return (
    <div>
      <h2>Alertes</h2>
      {erreur && <p style={{ color: "#b91c1c" }}>{erreur}</p>}
      {alertes.length === 0 && <p>Aucune alerte pour le moment.</p>}

      {alertes.map((a) => (
        <div
          key={a._id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "12px",
            marginBottom: "10px",
            background: a.lu ? "#fff" : "#fef9c3"
          }}
        >
          <strong>{a.titre}</strong>
          <p>{a.message}</p>
          <small>{new Date(a.dateCreation).toLocaleString("fr-FR")}</small>{" "}
          {!a.lu && (
            <button type="button" onClick={() => lire(a._id)}>Marquer comme lue</button>
          )}
        </div>
      ))}
    </div>
  );
}

export default PersonnelAlertes;