
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const ADMIN_UID = "8032ff74-bfb1-4287-af2e-0f4c280bf64f";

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
  const [sponsorshipRequests, setSponsorshipRequests] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  async function loadData() {
    setLoading(true);

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      setMessage("Connecte-toi pour accéder au tableau de bord.");
      setLoading(false);
      return;
    }

    if (userData.user.id !== ADMIN_UID) {
      setMessage("Accès refusé : compte administrateur non autorisé.");
      setLoading(false);
      return;
    }

    const [
      { data: apps, error: appsError },
      { data: offers, error: jobsError },
      { data: requests, error: requestsError }
    ] = await Promise.all([
      supabase
        .from("applications")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("jobs")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("sponsorship_requests")
        .select("*")
        .order("created_at", { ascending: false })
    ]);

    if (appsError || jobsError || requestsError) {
      setMessage(
        "Erreur de chargement : " +
        (appsError?.message ||
          jobsError?.message ||
          requestsError?.message)
      );
    } else {
      setApplications(apps || []);
      setJobs(offers || []);
      setSponsorshipRequests(requests || []);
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

  async function updateSponsorshipStatus(requestId, newStatus) {
    const request = sponsorshipRequests.find(
      (item) => item.id === requestId
    );

    if (!request) return;

    if (newStatus === "approved") {
      const confirmed = window.confirm(
        "As-tu vérifié que le paiement de " +
        request.amount +
        " FCFA a réellement été reçu ?"
      );

      if (!confirmed) return;
    } else {
      if (!window.confirm("Veux-tu vraiment refuser cette demande ?")) {
        return;
      }
    }

    const adminNote = window.prompt(
      "Ajoute une note de vérification (facultatif) :",
      ""
    );

    if (adminNote === null) return;

    setProcessingId(requestId);
    setMessage("Mise à jour en cours...");

    const { error } = await supabase
      .from("sponsorship_requests")
      .update({
        status: newStatus,
        admin_note: adminNote.trim() || null
      })
      .eq("id", requestId)
      .eq("status", "pending");

    if (error) {
      setMessage("Erreur : " + error.message);
      setProcessingId(null);
      return;
    }

    setMessage(
      newStatus === "approved"
        ? "Paiement approuvé. L'offre est sponsorisée pendant 7 jours."
        : "Demande refusée."
    );

    setProcessingId(null);
    await loadData();
  }

  function getJobTitle(jobId) {
    const job = jobs.find((item) => item.id === jobId);
    return job ? job.title : "Offre introuvable";
  }

  function formatDate(value) {
    if (!value) return "Non renseignée";
    return new Date(value).toLocaleString("fr-FR");
  }

  return (
    <main style={{
      padding: 20,
      fontFamily: "Arial",
      maxWidth: 850,
      margin: "auto"
    }}>
      <h1>JOBIVOIRE</h1>
      <h2>Tableau de bord administrateur</h2>

      <p>{message}</p>

      {loading && <p>Chargement...</p>}

      <hr />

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

      <hr />

      <h2>Offres d'emploi ({jobs.length})</h2>

      {jobs.map((job) => (
        <article
          key={job.id}
          style={{
            border: "1px solid #ddd",
            padding: 15,
            marginBottom: 12
          }}
        >
          <h3>{job.title}</h3>
          <p>{job.city} — {job.contract_type}</p>
          <p>Statut : {job.status}</p>
          <p>Sponsorisation : {job.is_sponsored ? "Oui" : "Non"}</p>

          {job.sponsored_until && (
            <p>
              Fin de sponsorisation : {formatDate(job.sponsored_until)}
            </p>
          )}

          <button onClick={() => editJob(job)}>Modifier</button>
          <button
            onClick={() => deleteJob(job.id)}
            style={{ marginLeft: 10 }}
          >
            Supprimer
          </button>
        </article>
      ))}

      <hr />

      <h2>Gestion des paiements et sponsorisations</h2>

      <p>Demandes reçues : {sponsorshipRequests.length}</p>

      {sponsorshipRequests.length === 0 && (
        <p>Aucune demande de sponsorisation pour le moment.</p>
      )}

      {sponsorshipRequests.map((request) => (
        <article
          key={request.id}
          style={{
            border: "1px solid #ccc",
            borderRadius: 8,
            padding: 15,
            marginBottom: 15
          }}
        >
          <h3>{getJobTitle(request.job_id)}</h3>

          <p>Moyen de paiement : {request.payment_method}</p>
          <p>Référence : {request.transaction_reference}</p>
          <p>Montant : {request.amount} FCFA</p>
          <p>Durée : {request.duration_days} jours</p>
          <p>Entreprise : {request.company_id}</p>
          <p>Date : {formatDate(request.created_at)}</p>

          <p>
            Statut : <strong>{request.status}</strong>
          </p>

          {request.reviewed_at && (
            <>
              <p>Date de vérification : {formatDate(request.reviewed_at)}</p>
              <p>Administrateur : {request.reviewed_by || "Non renseigné"}</p>
              <p>Note : {request.admin_note || "Aucune note"}</p>
            </>
          )}

          {request.status === "pending" && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                disabled={processingId === request.id}
                onClick={() =>
                  updateSponsorshipStatus(request.id, "approved")
                }
                style={{
                  padding: 12,
                  background: "#16803c",
                  color: "white",
                  border: "none",
                  borderRadius: 6
                }}
              >
                Approuver
              </button>

              <button
                disabled={processingId === request.id}
                onClick={() =>
                  updateSponsorshipStatus(request.id, "rejected")
                }
                style={{
                  padding: 12,
                  background: "#c62828",
                  color: "white",
                  border: "none",
                  borderRadius: 6
                }}
              >
                Refuser
              </button>
            </div>
          )}
        </article>
      ))}

      <hr />

      <h2>Gestion des candidatures</h2>
      <p>Nombre de candidatures : {applications.length}</p>

      {applications.map((app) => (
        <article
          key={app.id}
          style={{
            border: "1px solid #ddd",
            padding: 15,
            marginBottom: 12
          }}
        >
          <h3>{app.applicant_name}</h3>
          <p>Email : {app.applicant_email}</p>
          <p>Téléphone : {app.phone}</p>
          <p>Message : {app.message}</p>
        </article>
      ))}
    </main>
  );
}
