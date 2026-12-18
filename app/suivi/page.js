
"use client";

import { useState } from "react";

export default function Suivi() {
  const [token, setToken] = useState("");
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  async function searchApplication(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setApplication(null);

    try {
      const response = await fetch(
        `${url}/rest/v1/rpc/get_application_tracking`,
        {
          method: "POST",
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            p_tracking_token: token.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const result = await response.json();

      if (!result || result.length === 0) {
        throw new Error("Aucune candidature trouvée avec ce code.");
      }

      setApplication(result[0]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const statusLabels = {
    pending: "En attente",
    accepted: "Acceptée",
    rejected: "Refusée",
  };

  return (
    <main style={{
      fontFamily: "Arial, sans-serif",
      background: "#f4f7fb",
      minHeight: "100vh",
      padding: "30px 6%"
    }}>
      <div style={{
        maxWidth: "600px",
        margin: "auto",
        background: "white",
        padding: "25px",
        borderRadius: "12px"
      }}>
        <h1 style={{ color: "#0b1f3a" }}>
          JOBIVOIRE
        </h1>

        <h2>Suivre ma candidature</h2>

        <p>
          Saisissez le code personnel reçu après votre candidature.
        </p>

        <form onSubmit={searchApplication}>
          <input
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Votre code de suivi"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "14px",
              border: "1px solid #ccc",
              borderRadius: "8px",
              marginBottom: "15px"
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: "#155eef",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: "bold"
            }}
          >
            {loading ? "Recherche..." : "Consulter ma candidature"}
          </button>
        </form>

        {error && (
          <p style={{ color: "red", marginTop: "20px" }}>
            {error}
          </p>
        )}

        {application && (
          <div style={{
            marginTop: "25px",
            padding: "20px",
            background: "#eef4ff",
            borderRadius: "10px"
          }}>
            <h3>Résultat de votre candidature</h3>

            <p>
              <strong>Offre :</strong> {application.job_title}
            </p>

            <p>
              <strong>Ville :</strong> {application.city}
            </p>

            <p>
              <strong>Statut :</strong>{" "}
              {statusLabels[application.status] || application.status}
            </p>

            <p>
              <strong>Date :</strong>{" "}
              {new Date(application.created_at).toLocaleDateString("fr-FR")}
            </p>
          </div>
        )}

        <p style={{ marginTop: "25px" }}>
          <a href="/" style={{ color: "#155eef" }}>
            Retour à l'accueil
          </a>
        </p>
      </div>
    </main>
  );
}
