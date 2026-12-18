
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardCandidat() {
  const router = useRouter();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  useEffect(() => {
    async function loadApplications() {
      const token = localStorage.getItem("candidate_token");
      const savedUser = localStorage.getItem("candidate_user");

      if (!token || !savedUser) {
        router.push("/candidat/connexion");
        return;
      }

      try {
        const user = JSON.parse(savedUser);

        if (!user.email) {
          throw new Error("Adresse e-mail introuvable.");
        }

        setName(user.email);

        const response = await fetch(
          `${url}/rest/v1/applications?select=id,applicant_name,applicant_email,status,created_at,job_id,jobs(title,city)&applicant_email=eq.${encodeURIComponent(user.email)}&order=created_at.desc`,
          {
            headers: {
              apikey: key,
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || data.details || "Impossible de charger les candidatures."
          );
        }

        setApplications(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadApplications();
  }, [router, url, key]);

  function logout() {
    localStorage.removeItem("candidate_token");
    localStorage.removeItem("candidate_user");
    router.push("/candidat/connexion");
  }

  function translateStatus(status) {
    const statuses = {
      pending: "En attente",
      accepted: "Acceptée",
      rejected: "Refusée",
    };

    return statuses[status] || status || "En attente";
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7fb",
      padding: "25px 6%",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        maxWidth: "850px",
        margin: "auto"
      }}>
        <header style={{
          background: "#0b1f3a",
          color: "white",
          padding: "22px",
          borderRadius: "12px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px"
        }}>
          <div>
            <h1 style={{ margin: 0 }}>JOBIVOIRE</h1>
            <p style={{ marginBottom: 0 }}>Espace candidat</p>
          </div>

          <button
            onClick={logout}
            style={{
              padding: "11px 16px",
              background: "white",
              color: "#0b1f3a",
              border: "none",
              borderRadius: "7px",
              fontWeight: "bold"
            }}
          >
            Déconnexion
          </button>
        </header>

        <section style={{
          background: "white",
          padding: "22px",
          borderRadius: "12px",
          marginTop: "20px"
        }}>
          <h2>Bienvenue !</h2>
          <p>{name}</p>

          <h3>Mes candidatures</h3>

          {loading && <p>Chargement des candidatures...</p>}

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          {!loading && !error && applications.length === 0 && (
            <p>
              Aucune candidature trouvée pour cette adresse e-mail.
            </p>
          )}

          {!loading && applications.map((application) => (
            <article
              key={application.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "16px",
                marginTop: "15px"
              }}
            >
              <h3>
                {application.jobs?.title || "Offre d'emploi"}
              </h3>

              <p>
                Ville : {application.jobs?.city || "Non précisée"}
              </p>

              <p>
                Statut : <strong>
                  {translateStatus(application.status)}
                </strong>
              </p>

              <p>
                Date : {
                  new Date(application.created_at).toLocaleDateString("fr-FR")
                }
              </p>
            </article>
          ))}

          <a
            href="/"
            style={{
              display: "inline-block",
              marginTop: "22px",
              color: "#155eef",
              fontWeight: "bold"
            }}
          >
            Voir les offres d'emploi
          </a>
        </section>
      </div>
    </main>
  );
}
