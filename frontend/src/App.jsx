import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import EnseignantDashboard from "./pages/EnseignantDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

import StudentLayout from "./components/student/StudentLayout";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentAbsences from "./pages/student/StudentAbsences";
import JustifyAbsence from "./pages/student/JustifyAbsence";
import StudentNotifications from "./pages/student/StudentNotifications";
import StudentDiscipline from "./pages/student/StudentDiscipline";
import StudentProfile from "./pages/student/StudentProfile";
import PersonnelLayout from "./components/personneladm/PersonnelLayout";
import PersonnelDashboard from "./pages/personneladm/PersonnelDashboard";
import PersonnelReferentiels from "./pages/personneladm/PersonnelReferentiels";
import PersonnelJustificatifs from "./pages/personneladm/PersonnelJustificatifs";
import PersonnelSeuils from "./pages/personneladm/PersonnelSeuils";
import PersonnelAbsences from "./pages/personneladm/PersonnelAbsences";
import PersonnelStatistiques from "./pages/personneladm/PersonnelStatistiques";
import PersonnelAlertes from "./pages/personneladm/PersonnelAlertes";
import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute roles={["ADMIN"]}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/enseignant"
                    element={
                        <ProtectedRoute roles={["ENSEIGNANT"]}>
                            <EnseignantDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/student"
                    element={
                        <ProtectedRoute roles={["ETUDIANT"]}>
                            <StudentLayout />
                        </ProtectedRoute>
                    }
                >
                    
                    <Route index element={<StudentDashboard />} />
                    <Route path="absences" element={<StudentAbsences />} />
                    <Route path="justify/:id" element={<JustifyAbsence />} />
                    <Route path="notifications" element={<StudentNotifications />} />
                    <Route path="discipline" element={<StudentDiscipline />} />
                    <Route path="profile" element={<StudentProfile />} />
                </Route>
                <Route
                    path="/personneladm"
                    element={
                        <ProtectedRoute roles={["PERSONNEL_ADMINISTRATIF", "ADMIN"]}>
                            <PersonnelLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<PersonnelDashboard />} />
                    <Route path="referentiels" element={<PersonnelReferentiels />} />
                    <Route path="justificatifs" element={<PersonnelJustificatifs />} />
                    <Route path="seuils" element={<PersonnelSeuils />} />
                    <Route path="absences" element={<PersonnelAbsences />} />
                    <Route path="statistiques" element={<PersonnelStatistiques />} />
                    <Route path="alertes" element={<PersonnelAlertes />} />
                </Route>
                

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
