
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const emptyForm = {
  title: "",
  description: "",
  city: "",
  contract_type: "",
  education_level: "",
  experience_required: ""
};

export default function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setMessage("Connecte-toi pour accéder au tableau de bord.");
      setLoading(false);
      return;
    }

    const { data: apps, error: appsError } = await supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false });

    const { data: offers, error: jobsError } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });

    if (appsError || jobsError) {
      setMessage("Erreur de chargement des données.");
    } else {
      setApplications(apps || []);
      setJobs(offers || []);
      setMessage("");
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function changeField(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function saveJob(e) {
    e.preventDefault();
    setMessage("Enregistrement en cours...");

    const jobData = {
      ...form,
      status: "published"
    };

    const result = editingId
      ? await supabase.from("jobs").update(jobData).eq("id", editingId)
      : await supabase.from("jobs").insert([jobData]);

    if (result.error) {
      setMessage("Erreur : " + result.error.message);
      return;
    }

    setMessage(editingId ? "Offre modifiée !" : "Offre publiée !");
    setForm(emptyForm);
    setEditingId(null);
    await loadData();
  }

  function editJob(job) {
    setForm({
      title: job.title || "",
      description: job.description || "",
      city: job.city || "",
      contract_type: job.contract_type || "",
      education_level: job.education_level || "",
      experience_required: job.experience_required || ""
    });

    setEditingId(job.id);
    setMessage("Modification de l'offre sélectionnée.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteJob(id) {
    if (!window.confirm("Veux-tu vraiment supprimer cette offre ?")) return;

    const { error } = await supabase.from("jobs").delete().eq("id", id);

    if (error) {
      setMessage("Erreur : " + error.message);
      return;
    }

    setMessage("Offre supprimée.");
    await loadData();
  }

  return (
    <main style={{ padding: 20, fontFamily: "Arial", maxWidth: 850, margin: "auto" }}>
      <h1>JOBIVOIRE</h1>
      <h2>Tableau de bord administrateur</h2>

      <h2>Publier une offre d'emploi</h2>

      <form onSubmit={saveJob}>
        {[
          ["title", "Titre du poste"],
          ["city", "Ville"],
          ["contract_type", "Type de contrat"],
          ["education_level", "Niveau d'études"],
          ["experience_required", "Expérience demandée"]
        ].map(([name, label]) => (
          <div key={name} style={{ marginBottom: 12 }}>
            <label>{label}</label>
            <input
              name={name}
              value={form[name]}
              onChange={changeField}
              required
              style={{ display: "block", width: "100%", padding: 12, marginTop: 5 }}
            />
          </div>
        ))}

        <label>Description du poste</label>
        <textarea
          name="description"
          value={form.description}
          onChange={changeField}
          required
          rows={5}
          style={{ display: "block", width: "100%", padding: 12, marginTop: 5 }}
        />

        <button type="submit" style={{ marginTop: 15, padding: 14 }}>
          {editingId ? "Enregistrer les modifications" : "Publier l'offre"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
              setMessage("");
            }}
            style={{ marginLeft: 10, padding: 14 }}
          >
            Annuler
          </button>
        )}
      </form>

      <p>{message}</p>

      <hr />

      <h2>Offres d'emploi ({jobs.length})</h2>

      {jobs.map((job) => (
        <article key={job.id} style={{ border: "1px solid #ddd", padding: 15, marginBottom: 12 }}>
          <h3>{job.title}</h3>
          <p>{job.city} — {job.contract_type}</p>
          <p>Statut : {job.status}</p>
          <button onClick={() => editJob(job)}>Modifier</button>
          <button onClick={() => deleteJob(job.id)} style={{ marginLeft: 10 }}>
            Supprimer
          </button>
        </article>
      ))}

      <hr />

      <h2>Gestion des candidatures</h2>
      <p>Nombre de candidatures : {applications.length}</p>

      {loading && <p>Chargement...</p>}

      {applications.map((app) => (
        <article key={app.id} style={{ border: "1px solid #ddd", padding: 15, marginBottom: 12 }}>
          <h3>{app.applicant_name}</h3>
          <p>Email : {app.applicant_email}</p>
          <p>Téléphone : {app.phone}</p>
          <p>Message : {app.message}</p>
        </article>
      ))}
    </main>
  );
}
