
"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadJobs() {
      try {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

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
          const details = await response.text();
          throw new Error(`Erreur ${response.status} : ${details}`);
        }

        const data = await response.json();
        setJobs(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, []);

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()) &&
    (job.city || "").toLowerCase().includes(city.toLowerCase())
  );

  return (
    <main style={{ fontFamily: "Arial", color: "#172033" }}>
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
          style={{ padding: "14px", margin: "6px", borderRadius: "8px" }}
        />

        <input
          placeholder="Ville"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          style={{ padding: "14px", margin: "6px", borderRadius: "8px" }}
        />
      </section>

      <section style={{ padding: "30px 6%" }}>
        <h2>Offres d'emploi</h2>

        {loading && <p>Chargement des offres...</p>}
        {error && <p>{error}</p>}

        {!loading && !error && (
          <p>{filteredJobs.length} offre(s) trouvée(s)</p>
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <p>Aucune offre publiée pour le moment.</p>
        )}

        {filteredJobs.map((job) => (
          <article key={job.id} style={{
            padding: "20px",
            marginBottom: "15px",
            border: "1px solid #e1e5ed",
            borderRadius: "12px"
          }}>
            <h3>{job.title}</h3>
            <p>{job.city}</p>
            <p>{job.contract_type || "Type de contrat non précisé"}</p>
            <p>{job.description}</p>
            {job.education_level && <p>Formation : {job.education_level}</p>}
            {job.experience_required && <p>Expérience : {job.experience_required}</p>}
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
