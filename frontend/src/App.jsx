// frontend/src/App.jsx
import React, { useEffect, useState } from "react";

function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setHealth(data.status))
      .catch(() => setHealth("error"));
  }, []);

  return (
    <div style={{ fontFamily: "sans-serif", padding: "2rem" }}>
      <h1>Gestion Absences & Conseil Discipline</h1>
      <p>Backend health: {health ?? "loading..."}</p>
    </div>
  );
}

export default App;
