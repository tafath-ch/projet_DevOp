
import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, roles }) {
    const token = localStorage.getItem("token");
    const utilisateur = JSON.parse(
        localStorage.getItem("utilisateur") || "null"
    );

    if (!token || !utilisateur) {
        return <Navigate to="/" replace />;
    }

    if (roles && !roles.some(role => utilisateur.roles?.includes(role))) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;
