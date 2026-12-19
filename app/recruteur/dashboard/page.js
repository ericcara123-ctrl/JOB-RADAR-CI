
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
  const [companyForm, setCompanyForm] = useState({
    name: "",
    email: "",
    city: "",
    description: ""
  });

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [message, setMessage] = useState("Chargement...");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingCompany, setSavingCompany] = useState(false);
  const [downloadingCV, setDownloadingCV] = useState(null);

  // Notifications
  const [newApplications, setNewApplications] = useState(0);
  const [notificationMessage, setNotificationMessage] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  // Écoute automatique des nouvelles candidatures
  useEffect(() => {
    if (jobs.length === 0) return;

    const channel = supabase
      .channel("nouvelles-candidatures-recruteur")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "applications"
        },
        (payload) => {
          const incoming = payload.new;

          const belongsToCompany = jobs.some(
            (job) => job.id === incoming.job_id
          );

          if (!belongsToCompany) return;

          setApplications((previous) => {
            if (
              previous.some(
                (application) => application.id === incoming.id
              )
            ) {
              return previous;
            }

            return [incoming, ...previous];
          });

          setNewApplications((previous) => previous + 1);

          setNotificationMessage(
            "Nouvelle candidature reçue de " +
            (incoming.applicant_name || "un candidat") +
            " !"
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [jobs]);

  async function loadData() {
    setLoading(true);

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

      if (companyError) throw companyError;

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

        if (insertError) throw insertError;

        currentCompany = newCompany;
      }

      setCompany(currentCompany);

      setCompanyForm({
        name: currentCompany.name || "",
        email: currentCompany.email || "",
        city: currentCompany.city || "",
        description: currentCompany.description || ""
      });

      const { data: jobsData, error: jobsError } =
        await supabase
          .from("jobs")
          .select("*")
          .eq("company_id", currentCompany.id)
          .order("created_at", { ascending: false });

      if (jobsError) throw jobsError;

      const currentJobs = jobsData || [];
      setJobs(currentJobs);

      if (currentJobs.length === 0) {
        setApplications([]);
        setMessage("");
        return;
      }

      const jobIds = currentJobs.map((job) => job.id);

      const { data: applicationsData, error: applicationsError } =
        await supabase
          .from("applications")
          .select("*")
          .in("job_id", jobIds)
          .order("created_at", { ascending: false });

      if (applicationsError) throw applicationsError;

      setApplications(applicationsData || []);
      setMessage("");

    } catch (error) {
      setMessage("Erreur : " + error.message);
    } finally {
      setLoading(false);
    }
  }

  // Téléchargement sécurisé du CV
  async function downloadCV(application) {
    if (!application.cv_path) {
      setMessage("Aucun CV joint à cette candidature.");
      return;
    }

    if (downloadingCV) return;

    setDownloadingCV(application.id);
    setMessage("Préparation du CV...");

    try {
      const { data, error } = await supabase.storage
        .from("cv-candidats")
        .createSignedUrl(application.cv_path, 60);

      if (error) throw error;

      if (!data?.signedUrl) {
        throw new Error("Lien de téléchargement indisponible.");
      }

      setMessage("CV prêt. Ouverture du fichier...");

      window.location.assign(data.signedUrl);

    } catch (error) {
      setMessage("Erreur de téléchargement : " + error.message);
    } finally {
      setDownloadingCV(null);
    }
  }

  function changeField(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  }

  function changeCompanyField(e) {
    setCompanyForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  }

  async function saveCompany(e) {
    e.preventDefault();

    if (!company || savingCompany) return;

    setSavingCompany(true);
    setMessage("Enregistrement du profil...");

    try {
      const { data, error } = await supabase
        .from("companies")
        .update({
          name: companyForm.name,
          email: companyForm.email,
          city: companyForm.city,
          description: companyForm.description
        })
        .eq("id", company.id)
        .select()
        .single();

      if (error) throw error;

      setCompany(data);
      setMessage("Profil entreprise mis à jour avec succès.");

    } catch (error) {
      setMessage("Erreur : " + error.message);
    } finally {
      setSavingCompany(false);
    }
  }

  async function saveJob(e) {
    e.preventDefault();

    if (!company || saving) return;

    setSaving(true);
    setMessage("Publication en cours...");

    const jobData = {
      ...form,
      company_id: company.id,
      status: "published"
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

        setMessage("Offre modifiée et publiée avec succès.");

      } else {
        const { data, error } = await supabase
          .from("jobs")
          .insert([jobData])
          .select()
          .single();

        if (error) throw error;

        setJobs((previous) => [data, ...previous]);
        setMessage("Votre offre est publiée avec succès !");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadData();

    } catch (error) {
      setMessage("Erreur : " + error.message);
    } finally {
      setSaving(false);
    }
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

    setApplications((previous) =>
      previous.filter((application) =>
        application.job_id !== id
      )
    );

    setMessage("Offre supprimée.");
  }

  async function updateApplicationStatus(id, newStatus) {
    const { data, error } = await supabase
      .from("applications")
      .update({ status: newStatus })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      setMessage("Erreur de modification : " + error.message);
      return;
    }

    setApplications((previous) =>
      previous.map((application) =>
        application.id === id ? data : application
      )
    );

    setMessage("Statut de la candidature mis à jour.");
  }

  function openNotifications() {
    setNewApplications(0);
    setNotificationMessage("");

    document
      .getElementById("applications-section")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/recruteur/connexion");
  }

  function formatDate(date) {
    if (!date) return "Date non disponible";

    return new Date(date).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  if (loading) {
    return <main style={{ padding: 20 }}>Chargement...</main>;
  }

  const inputStyle = {
    display: "block",
    width: "100%",
    padding: 12,
    marginTop: 5,
    marginBottom: 12,
    boxSizing: "border-box"
  };

  return (
    <main style={{
      maxWidth: 850,
      margin: "auto",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <h1>JOBIVOIRE</h1>
      <h2>Espace recruteur</h2>

      {/* Cloche de notifications */}
      <button
        onClick={openNotifications}
        style={{
          padding: 14,
          borderRadius: 8,
          border: "1px solid #ddd",
          background: "#f5f5f5",
          fontSize: 17,
          cursor: "pointer",
          marginBottom: 15
        }}
      >
        🔔 Notifications
        {newApplications > 0 && (
          <strong style={{
            background: "#dc2626",
            color: "white",
            borderRadius: 20,
            padding: "3px 8px",
            marginLeft: 8
          }}>
            {newApplications}
          </strong>
        )}
      </button>

      {notificationMessage && (
        <div style={{
          padding: 15,
          background: "#e0f2fe",
          border: "1px solid #38bdf8",
          borderRadius: 8,
          marginBottom: 15
        }}>
          <strong>🔔 {notificationMessage}</strong>
          <p>Consulte tes candidatures reçues.</p>
        </div>
      )}

      {company && (
        <>
          <h3>{company.name}</h3>
          <p>{company.city}</p>
        </>
      )}

      <button onClick={logout}>Déconnexion</button>

      <button
        onClick={loadData}
        style={{ marginLeft: 10 }}
      >
        Actualiser
      </button>

      <hr />

      <h2>Mon profil entreprise</h2>

      <form onSubmit={saveCompany}>
        <label>Nom de l'entreprise</label>
        <input
          name="name"
          value={companyForm.name}
          onChange={changeCompanyField}
          required
          style={inputStyle}
        />

        <label>E-mail professionnel</label>
        <input
          name="email"
          type="email"
          value={companyForm.email}
          onChange={changeCompanyField}
          required
          style={inputStyle}
        />

        <label>Ville</label>
        <input
          name="city"
          value={companyForm.city}
          onChange={changeCompanyField}
          required
          style={inputStyle}
        />

        <label>Description de l'entreprise</label>
        <textarea
          name="description"
          value={companyForm.description}
          onChange={changeCompanyField}
          rows={4}
          style={inputStyle}
        />

        <button
          type="submit"
          disabled={savingCompany}
          style={{ padding: 14 }}
        >
          {savingCompany
            ? "Enregistrement..."
            : "Enregistrer mon profil"}
        </button>
      </form>

      <p>{message}</p>

      <hr />

      <h2>Publier une offre</h2>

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
              style={inputStyle}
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
          style={inputStyle}
        />

        <button
          type="submit"
          disabled={saving}
          style={{ padding: 14, marginTop: 15 }}
        >
          {saving
            ? "Publication en cours..."
            : editingId
              ? "Enregistrer et publier"
              : "Publier l'offre"}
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

      <hr />

      <h2 id="applications-section">
        Candidatures reçues ({applications.length})
      </h2>

      {applications.length === 0 && (
        <p>Aucune candidature reçue pour le moment.</p>
      )}

      {applications.map((application) => {
        const relatedJob = jobs.find(
          (job) => job.id === application.job_id
        );

        return (
          <article
            key={application.id}
            style={{
              border: "1px solid #ddd",
              padding: 15,
              marginBottom: 15,
              borderRadius: 8
            }}
          >
            <h3>{application.applicant_name}</h3>

            <p>
              <strong>Offre :</strong>{" "}
              {relatedJob?.title || "Offre inconnue"}
            </p>

            <p>
              <strong>E-mail :</strong>{" "}
              {application.applicant_email || "Non renseigné"}
            </p>

            <p>
              <strong>Téléphone :</strong>{" "}
              {application.phone || "Non renseigné"}
            </p>

            <p>
              <strong>Message :</strong>{" "}
              {application.message || "Aucun message"}
            </p>

            <p>
              <strong>Reçue le :</strong>{" "}
              {formatDate(application.created_at)}
            </p>

            {/* Bouton de téléchargement du CV */}
            {application.cv_path ? (
              <button
                type="button"
                onClick={() => downloadCV(application)}
                disabled={downloadingCV !== null}
                style={{
                  padding: 12,
                  marginTop: 8,
                  marginBottom: 12,
                  background: "#166534",
                  color: "white",
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer"
                }}
              >
                {downloadingCV === application.id
                  ? "Préparation du CV..."
                  : "📄 Télécharger le CV"}
              </button>
            ) : (
              <p>Aucun CV joint.</p>
            )}

            <p>
              <strong>Statut de la candidature :</strong>
            </p>

            <select
              value={application.status || "pending"}
              onChange={(e) =>
                updateApplicationStatus(
                  application.id,
                  e.target.value
                )
              }
              style={inputStyle}
            >
              <option value="pending">En attente</option>
              <option value="accepted">Acceptée</option>
              <option value="rejected">Refusée</option>
            </select>
          </article>
        );
      })}
    </main>
  );
}
