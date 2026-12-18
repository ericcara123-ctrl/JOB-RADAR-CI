
"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [form, setForm] = useState({
    applicant_name: "",
    applicant_email: "",
    phone: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [trackingToken, setTrackingToken] = useState("");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  useEffect(() => {
    async function loadJobs() {
      try {
        if (!url || !key) {
          throw new Error("Configuration Supabase manquante.");
        }

        const response = await fetch(
          `${url}/rest/v1/jobs?select=id,title,description,city,contract_type,education_level,experience_required,created_at&status=eq.published&order=created_at.desc`,
          {
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(await response.text());
        }

        setJobs(await response.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, [url, key]);

  async function submitApplication(e) {
    e.preventDefault();

    if (!selectedJob) return;

    setSending(true);
    setError("");
    setSuccess("");
    setTrackingToken("");

    try {
      const response = await fetch(
        `${url}/rest/v1/rpc/submit_application`,
        {
          method: "POST",
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            p_job_id: selectedJob.id,
            p_applicant_name: form.applicant_name,
            p_applicant_email: form.applicant_email,
            p_phone: form.phone,
            p_message: form.message,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const result = await response.json();
      const token = typeof result === "string" ? result : result?.[0];

      if (!token) {
        throw new Error("Le code de suivi n'a pas été reçu.");
      }

      setTrackingToken(token);
      setSuccess("Votre candidature a été envoyée avec succès !");

      setForm({
        applicant_name: "",
        applicant_email: "",
        phone: "",
        message: "",
      });

      setSelectedJob(null);
    } catch (err) {
      setError("Impossible d'envoyer la candidature : " + err.message);
    } finally {
      setSending(false);
    }
  }

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()) &&
    (job.city || "").toLowerCase().includes(city.toLowerCase())
  );

  return (
    <main style={{
      fontFamily: "Arial, sans-serif",
      color: "#172033",
      background: "#f7f9fc",
      minHeight: "100vh"
    }}>
      <header style={{
        padding: "22px 6%",
        background: "#0b1f3a",
        color: "white",
        textAlign: "center"
      }}>
        <h2>JOBIVOIRE</h2>
        <p>L'emploi à portée de main.</p>
      </header>

      <section style={{
        background: "#eef4ff",
        padding: "45px 6%",
        textAlign: "center"
      }}>
        <h1>Trouvez votre prochain emploi</h1>
        <p>Les opportunités professionnelles en Côte d'Ivoire.</p>

        <input
          placeholder="Métier ou mot-clé"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "14px",
            margin: "6px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            maxWidth: "100%"
          }}
        />

        <input
          placeholder="Ville"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          style={{
            padding: "14px",
            margin: "6px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            maxWidth: "100%"
          }}
        />
      </section>

      <section style={{
        padding: "30px 6%",
        maxWidth: "850px",
        margin: "auto"
      }}>
        <h2>Offres d'emploi</h2>

        {loading && <p>Chargement des offres...</p>}

        {error && <p style={{ color: "red" }}>{error}</p>}

        {success && (
          <div style={{
            background: "#e8f8ee",
            padding: "18px",
            borderRadius: "10px",
            marginBottom: "20px"
          }}>
            <h3 style={{ color: "green" }}>{success}</h3>
            <p>Votre code personnel de suivi :</p>
            <strong style={{ overflowWrap: "anywhere" }}>
              {trackingToken}
            </strong>
            <p>
              Conservez ce code. Il vous permettra de suivre
              l'évolution de votre candidature.
            </p>
            <a
              href="/suivi"
              style={{
                display: "inline-block",
                background: "#155eef",
                color: "white",
                padding: "12px 18px",
                borderRadius: "8px",
                textDecoration: "none"
              }}
            >
              Suivre ma candidature
            </a>
          </div>
        )}

        {!loading && !error && (
          <p>{filteredJobs.length} offre(s) trouvée(s)</p>
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <p>Aucune offre publiée pour le moment.</p>
        )}

        {filteredJobs.map((job) => (
          <article key={job.id} style={{
            padding: "20px",
            marginBottom: "18px",
            background: "white",
            border: "1px solid #e1e5ed",
            borderRadius: "12px"
          }}>
            <h3>{job.title}</h3>
            <p>{job.city}</p>
            <p>{job.contract_type || "Contrat non précisé"}</p>
            <p>{job.description}</p>

            {job.education_level && (
              <p>Formation : {job.education_level}</p>
            )}

            {job.experience_required && (
              <p>Expérience : {job.experience_required}</p>
            )}

            <button
              onClick={() => {
                setSelectedJob(job);
                setError("");
                setSuccess("");
                setTrackingToken("");
              }}
              style={{
                background: "#155eef",
                color: "white",
                padding: "13px 22px",
                border: "none",
                borderRadius: "8px",
                fontWeight: "bold",
                marginTop: "10px"
              }}
            >
              Postuler
            </button>

            {selectedJob?.id === job.id && (
              <form onSubmit={submitApplication} style={{
                marginTop: "20px",
                padding: "15px",
                background: "#f1f5ff",
                borderRadius: "10px"
              }}>
                <h3>Formulaire de candidature</h3>

                <input
                  required
                  placeholder="Nom et prénom"
                  value={form.applicant_name}
                  onChange={(e) => setForm({
                    ...form,
                    applicant_name: e.target.value
                  })}
                  style={fieldStyle}
                />

                <input
                  required
                  type="email"
                  placeholder="Adresse e-mail"
                  value={form.applicant_email}
                  onChange={(e) => setForm({
                    ...form,
                    applicant_email: e.target.value
                  })}
                  style={fieldStyle}
                />

                <input
                  required
                  type="tel"
                  placeholder="Numéro WhatsApp"
                  value={form.phone}
                  onChange={(e) => setForm({
                    ...form,
                    phone: e.target.value
                  })}
                  style={fieldStyle}
                />

                <textarea
                  required
                  placeholder="Présentez-vous et expliquez votre motivation"
                  value={form.message}
                  onChange={(e) => setForm({
                    ...form,
                    message: e.target.value
                  })}
                  style={{
                    ...fieldStyle,
                    minHeight: "110px"
                  }}
                />

                <button
                  type="submit"
                  disabled={sending}
                  style={{
                    background: "#0b1f3a",
                    color: "white",
                    padding: "13px 22px",
                    border: "none",
                    borderRadius: "8px",
                    width: "100%",
                    fontWeight: "bold"
                  }}
                >
                  {sending
                    ? "Envoi en cours..."
                    : "Envoyer ma candidature"}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  style={{
                    padding: "10px",
                    marginTop: "8px",
                    border: "none",
                    background: "transparent"
                  }}
                >
                  Annuler
                </button>
              </form>
            )}
          </article>
        ))}
      </section>

      <footer style={{
        background: "#0b1f3a",
        color: "white",
        padding: "25px",
        textAlign: "center"
      }}>
        © 2026 JOBIVOIRE - L'emploi à portée de main.
      </footer>
    </main>
  );
}

const fieldStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "13px",
  marginBottom: "12px",
  border: "1px solid #ccd3df",
  borderRadius: "8px",
  fontSize: "15px"
};
