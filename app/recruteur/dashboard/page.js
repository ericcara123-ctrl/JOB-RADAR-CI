
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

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

export default function RecruteurDashboard() {
  const router = useRouter();

  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("Chargement...");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      const user = sessionData?.session?.user;

      if (sessionError || !user) {
        router.replace("/recruteur/connexion");
        return;
      }

      const { data: companyData, error: companyError } =
        await supabase
          .from("companies")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

      if (companyError) {
        setMessage("Erreur profil : " + companyError.message);
        setLoading(false);
        return;
      }

      let currentCompany = companyData;

      if (!currentCompany) {
        const { data: newCompany, error: insertError } =
          await supabase
            .from("companies")
            .insert([{
              user_id: user.id,
              name: "Recruteur indépendant",
              email: user.email,
              city: "Abidjan",
              description: "Profil recruteur indépendant"
            }])
            .select()
            .single();

        if (insertError) {
          setMessage(
            "Impossible de créer le profil : " +
            insertError.message
          );
          setLoading(false);
          return;
        }

        currentCompany = newCompany;
      }

      setCompany(currentCompany);

      const { data: jobsData, error: jobsError } =
        await supabase
          .from("jobs")
          .select("*")
          .eq("company_id", currentCompany.id)
          .order("created_at", { ascending: false });

      if (jobsError) {
        setMessage("Erreur offres : " + jobsError.message);
      } else {
        setJobs(jobsData || []);
        setMessage("");
      }
    } catch (error) {
      setMessage("Erreur : " + error.message);
    }

    setLoading(false);
  }

  function changeField(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  }

  async function saveJob(e) {
    e.preventDefault();

    if (!company || saving) return;

    setSaving(true);
    setMessage("Envoi en cours...");

    const jobData = {
      ...form,
      company_id: company.id,
      status: "pending"
    };

    try {
      if (editingId) {
        const { data, error } = await supabase
          .from("jobs")
          .update(jobData)
          .eq("id", editingId)
          .eq("company_id", company.id)
          .select()
          .single();

        if (error) throw error;

        setJobs((previous) =>
          previous.map((job) =>
            job.id === editingId ? data : job
          )
        );

        setMessage("Offre modifiée et envoyée pour validation.");
      } else {
        const { data, error } = await supabase
          .from("jobs")
          .insert([jobData])
          .select()
          .single();

        if (error) throw error;

        setJobs((previous) => [data, ...previous]);

        setMessage(
          "Votre offre a été envoyée pour validation."
        );
      }

      setForm(emptyForm);
      setEditingId(null);
    } catch (error) {
      setMessage("Erreur : " + error.message);
    }

    setSaving(false);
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
    setMessage("");
  }

  async function deleteJob(id) {
    if (!window.confirm("Supprimer cette offre ?")) return;

    const { error } = await supabase
      .from("jobs")
      .delete()
      .eq("id", id)
      .eq("company_id", company.id);

    if (error) {
      setMessage("Erreur : " + error.message);
      return;
    }

    setJobs((previous) =>
      previous.filter((job) => job.id !== id)
    );

    setMessage("Offre supprimée.");
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/recruteur/connexion");
  }

  if (loading) {
    return <main style={{ padding: 20 }}>Chargement...</main>;
  }

  return (
    <main style={{
      maxWidth: 850,
      margin: "auto",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <h1>JOBIVOIRE</h1>
      <h2>Espace recruteur</h2>

      {company && (
        <>
          <h3>{company.name}</h3>
          <p>{company.city}</p>
        </>
      )}

      <button onClick={logout}>Déconnexion</button>

      <hr />

      <h2>
        {editingId ? "Modifier une offre" : "Publier une offre"}
      </h2>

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
              style={{
                display: "block",
                width: "100%",
                padding: 12,
                marginTop: 5,
                boxSizing: "border-box"
              }}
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
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            marginTop: 5,
            boxSizing: "border-box"
          }}
        />

        <button
          type="submit"
          disabled={saving}
          style={{ padding: 14, marginTop: 15 }}
        >
          {saving
            ? "Envoi en cours..."
            : editingId
              ? "Enregistrer"
              : "Envoyer pour validation"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
              setMessage("");
            }}
            style={{ padding: 14, marginLeft: 10 }}
          >
            Annuler
          </button>
        )}
      </form>

      <p>{message}</p>

      <hr />

      <h2>Mes offres ({jobs.length})</h2>

      {jobs.length === 0 && (
        <p>Aucune offre pour le moment.</p>
      )}

      {jobs.map((job) => (
        <article
          key={job.id}
          style={{
            border: "1px solid #ddd",
            padding: 15,
            marginBottom: 12,
            borderRadius: 8
          }}
        >
          <h3>{job.title}</h3>
          <p>{job.city} — {job.contract_type}</p>
          <p>Statut : {job.status}</p>

          <button onClick={() => editJob(job)}>
            Modifier
          </button>

          <button
            onClick={() => deleteJob(job.id)}
            style={{ marginLeft: 10 }}
          >
            Supprimer
          </button>
        </article>
      ))}
    </main>
  );
}
