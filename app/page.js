
"use client";

import { useState } from "react";

const jobs = [
  {
    title: "Agent commercial",
    company: "Entreprise partenaire",
    city: "Abidjan",
    type: "Temps plein",
    category: "Commerce",
  },
  {
    title: "Chauffeur livreur",
    company: "Entreprise partenaire",
    city: "Yopougon",
    type: "CDD",
    category: "Transport",
  },
  {
    title: "Assistant administratif",
    company: "Entreprise partenaire",
    city: "Cocody",
    type: "Temps plein",
    category: "Administration",
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.company} ${job.category}`
      .toLowerCase()
      .includes(search.toLowerCase()) &&
    job.city.toLowerCase().includes(city.toLowerCase())
  );

  return (
    <main style={{ fontFamily: "Arial", color: "#172033" }}>
      <header style={{
        padding: "22px 6%",
        background: "#0b1f3a",
        color: "white",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <h2 style={{ margin: 0 }}>JOBIVOIRE</h2>
        <span>L'emploi à portée de main.</span>
      </header>

      <section style={{
        background: "#eef4ff",
        padding: "65px 6%",
        textAlign: "center"
      }}>
        <h1 style={{ fontSize: "36px" }}>
          Trouvez votre prochain emploi
        </h1>
        <p>Les opportunités professionnelles en Côte d'Ivoire.</p>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          justifyContent: "center",
          marginTop: "25px"
        }}>
          <input
            placeholder="Métier ou mot-clé"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ padding: "14px", borderRadius: "8px", border: "1px solid #ccc" }}
          />
          <input
            placeholder="Ville"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            style={{ padding: "14px", borderRadius: "8px", border: "1px solid #ccc" }}
          />
        </div>
      </section>

      <section style={{ padding: "35px 6%" }}>
        <h2>Offres d'emploi</h2>
        <p>{filteredJobs.length} offre(s) trouvée(s)</p>

        {filteredJobs.length === 0 ? (
          <p>Aucune offre ne correspond à votre recherche.</p>
        ) : (
          filteredJobs.map((job, index) => (
            <article key={index} style={{
              padding: "20px",
              marginBottom: "15px",
              border: "1px solid #e1e5ed",
              borderRadius: "12px"
            }}>
              <h3>{job.title}</h3>
              <p>{job.company}</p>
              <p>{job.city} · {job.type}</p>
              <span>{job.category}</span>
            </article>
          ))
        )}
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
