
"use client";

import { useState } from "react";

export default function Suivi() {
  const [email, setEmail] = useState("");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  async function searchApplications(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setApplications([]);
    setSearched(false);

    try {
      const response = await fetch(
        `${url}/rest/v1/applications?select=id,applicant_name,applicant_email,status,created_at,job_id,jobs(title,city)&applicant_email=eq.${encodeURIComponent(email.trim())}&order=created_at.desc`,
        {
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`
          }
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();

      setApplications(data);
      setSearched(true);

    } catch (err) {
      setError("Erreur : " + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f7f9fc",
      fontFamily: "Arial",
      padding: "25px 6%"
    }}>
      <div style={{
        maxWidth: "650px",
        margin: "auto"
      }}>
        <h1 style={{ color: "#0b1f3a" }}>JOBIVOIRE</h1>

        <h2>Suivi de mes candidatures</h2>

        <p>
          Entrez l'adresse e-mail utilisée lors de votre candidature
          pour consulter son état.
        </p>

        <form onSubmit={searchApplications}>
          <input
            type="email"
            required
            placeholder="Votre adresse e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 14,
              border: "1px solid #ccc",
              borderRadius: 8,
              marginBottom: 12
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: 14,
              background: "#155eef",
              color: "white",
              border: "none",
              borderRadius: 8,
              fontWeight: "bold"
            }}
          >
            {loading ? "Recherche..." : "Consulter mes candidatures"}
          </button>
        </form>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        {searched && applications.length === 0 && (
          <p>Aucune candidature trouvée pour cette adresse e-mail.</p>
        )}

        {applications.map((application) => {
          const status = application.status || "pending";

          const statusLabels = {
            pending: "En attente",
            accepted: "Acceptée",
            rejected: "Refusée"
          };

          const statusColors = {
            pending: "#b7791f",
            accepted: "#16803c",
            rejected: "#c53030"
          };

          return (
            <article
              key={application.id}
              style={{
                background: "white",
                padding: 18,
                marginTop: 18,
                borderRadius: 10,
                border: "1px solid #ddd"
              }}
            >
              <h3>
                {application.jobs?.title || "Offre d'emploi"}
              </h3>

              <p>
                Ville : {application.jobs?.city || "Non précisée"}
              </p>

              <p>
                Candidat : {application.applicant_name}
              </p>

              <p>
                Date :{" "}
                {new Date(application.created_at).toLocaleDateString("fr-FR")}
              </p>

              <p style={{
                color: statusColors[status] || "#333",
                fontWeight: "bold",
                fontSize: 18
              }}>
                Statut : {statusLabels[status] || "En attente"}
              </p>
            </article>
          );
        })}
      </div>
    </main>
  );
}
