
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

  const [cvFile, setCvFile] = useState(null);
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

        if (!response.ok) throw new Error(await response.text());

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

    let createdToken = "";

    try {
      if (cvFile) {
        if (
          cvFile.type !== "application/pdf" ||
          !cvFile.name.toLowerCase().endsWith(".pdf")
        ) {
          throw new Error("Le CV doit être au format PDF.");
        }

        if (cvFile.size > 5 * 1024 * 1024) {
          throw new Error("Le CV ne doit pas dépasser 5 Mo.");
        }
      }

      // 1. Enregistrer la candidature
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

      if (!response.ok) throw new Error(await response.text());

      const result = await response.json();
      const token = typeof result === "string" ? result : result?.[0];

      if (!token) {
        throw new Error("Le code de suivi n'a pas été reçu.");
      }

      createdToken = token;

      // 2. Envoyer le CV dans le stockage privé
      if (cvFile) {
        const cvPath = `candidatures/${token}/cv.pdf`;

        const uploadResponse = await fetch(
          `${url}/storage/v1/object/cv-candidats/${cvPath}`,
          {
            method: "POST",
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`,
              "Content-Type": "application/pdf",
              "x-upsert": "false",
            },
            body: cvFile,
          }
        );

        if (!uploadResponse.ok) {
          throw new Error(
            "La candidature est enregistrée, mais le CV n'a pas pu être envoyé. " +
            await uploadResponse.text()
          );
        }

        // 3. Associer le CV à la candidature
        const attachResponse = await fetch(
          `${url}/rest/v1/rpc/attach_application_cv`,
          {
            method: "POST",
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              p_tracking_token: token,
              p_cv_path: cvPath,
            }),
          }
        );

        if (!attachResponse.ok) {
          throw new Error(
            "La candidature est enregistrée, mais le CV n'a pas pu être associé. " +
            await attachResponse.text()
          );
        }
      }

      setTrackingToken(token);

      setSuccess(
        cvFile
          ? "Votre candidature et votre CV ont été envoyés avec succès !"
          : "Votre candidature a été envoyée avec succès !"
      );

      setForm({
        applicant_name: "",
        applicant_email: "",
        phone: "",
        message: "",
      });

      setCvFile(null);
      setSelectedJob(null);

    } catch (err) {
      if (createdToken) {
        setTrackingToken(createdToken);
        setSuccess(
          "Votre candidature est enregistrée, mais une erreur est survenue pendant l'ajout du CV."
        );
        setError(err.message);
      } else {
        setError("Impossible d'envoyer la candidature : " + err.message);
      }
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

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "15px",
    borderRadius: "12px",
    border: "1px solid #dce3ed",
    background: "white",
    fontSize: "15px",
    outline: "none",
    marginBottom: "12px",
  };

  const buttonStyle = {
    background: "#f28b25",
    color: "#10213a",
    padding: "14px 22px",
    border: "none",
    borderRadius: "12px",
    fontWeight: "bold",
    fontSize: "15px",
    cursor: "pointer",
  };

  const linkStyle = {
    color: "white",
    textDecoration: "none",
    fontSize: "14px",
    padding: "8px 4px",
  };

  return (
    <main style={{
      fontFamily: "Arial, sans-serif",
      color: "#18263d",
      background: "#f5f7fb",
      minHeight: "100vh",
    }}>

      <header style={{
        background: "#0b1f3a",
        color: "white",
        padding: "20px 6%",
      }}>
        <div style={{
          maxWidth: "1100px",
          margin: "auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "25px", letterSpacing: "1px" }}>
              JOBI<span style={{ color: "#f28b25" }}>VOIRE</span>
            </h2>
            <p style={{ margin: "5px 0 0", color: "#cbd5e1", fontSize: "13px" }}>
              L'emploi à portée de main.
            </p>
          </div>

          <nav style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}>
            <a href="/" style={linkStyle}>Accueil</a>
            <a href="/a-propos" style={linkStyle}>À propos</a>
            <a href="/contact" style={linkStyle}>Contact</a>

            <a href="/recruteur/connexion" style={{
              color: "white",
              textDecoration: "none",
              border: "1px solid #718096",
              borderRadius: "10px",
              padding: "11px 14px",
              fontSize: "13px",
            }}>
              Espace recruteur
            </a>
          </nav>
        </div>
      </header>

      <section style={{
        background: "linear-gradient(135deg, #0b1f3a, #173d68)",
        color: "white",
        padding: "55px 6% 65px",
        textAlign: "center",
      }}>
        <div style={{ maxWidth: "750px", margin: "auto" }}>
          <span style={{
            background: "#25476d",
            color: "#ffc27b",
            padding: "8px 14px",
            borderRadius: "30px",
            fontSize: "12px",
          }}>
            OPPORTUNITÉS EN CÔTE D'IVOIRE
          </span>

          <h1 style={{
            fontSize: "clamp(30px, 6vw, 48px)",
            lineHeight: 1.15,
            margin: "25px 0 15px",
          }}>
            Votre prochain emploi commence ici.
          </h1>

          <p style={{
            color: "#d5dfeb",
            fontSize: "16px",
            lineHeight: 1.7,
            marginBottom: "30px",
          }}>
            Découvrez des offres d'emploi adaptées à votre profil.
            Débutant, sans diplôme ou expérimenté : votre opportunité vous attend.
          </p>

          <div style={{
            background: "white",
            padding: "15px",
            borderRadius: "16px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "8px",
            textAlign: "left",
          }}>
            <input
              placeholder="Quel métier recherchez-vous ?"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ ...inputStyle, margin: 0 }}
            />

            <input
              placeholder="Ville : Abidjan, Bouaké..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              style={{ ...inputStyle, margin: 0 }}
            />

            <button
              onClick={() => document.getElementById("offres")?.scrollIntoView({
                behavior: "smooth"
              })}
              style={buttonStyle}
            >
              Rechercher un emploi
            </button>
          </div>
        </div>
      </section>

      <section style={{
        maxWidth: "1050px",
        margin: "auto",
        padding: "35px 6%",
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-around",
          gap: "15px",
          flexWrap: "wrap",
          background: "white",
          borderRadius: "16px",
          padding: "22px 12px",
          boxShadow: "0 5px 20px rgba(20,40,70,0.04)",
          textAlign: "center",
        }}>
          <div>
            <strong style={{ fontSize: "22px", color: "#f28b25" }}>100%</strong>
            <p style={{ margin: "5px 0 0", fontSize: "13px" }}>En ligne</p>
          </div>
          <div>
            <strong style={{ fontSize: "22px", color: "#f28b25" }}>CI</strong>
            <p style={{ margin: "5px 0 0", fontSize: "13px" }}>Partout en Côte d'Ivoire</p>
          </div>
          <div>
            <strong style={{ fontSize: "22px", color: "#f28b25" }}>Simple</strong>
            <p style={{ margin: "5px 0 0", fontSize: "13px" }}>Candidature directe</p>
          </div>
        </div>
      </section>

      <section id="offres" style={{
        maxWidth: "1050px",
        margin: "auto",
        padding: "15px 6% 55px",
      }}>
        <div style={{ marginBottom: "25px" }}>
          <p style={{
            color: "#f28b25",
            fontWeight: "bold",
            fontSize: "12px",
            letterSpacing: "1px",
          }}>
            TROUVEZ VOTRE OPPORTUNITÉ
          </p>

          <h2 style={{ fontSize: "27px", margin: "5px 0" }}>
            Offres d'emploi disponibles
          </h2>

          {!loading && !error && (
            <p style={{ color: "#64748b" }}>
              {filteredJobs.length} offre(s) trouvée(s)
            </p>
          )}
        </div>

        {loading && <p>Chargement des offres...</p>}

        {error && <p style={{ color: "#c62828", overflowWrap: "anywhere" }}>{error}</p>}

        {success && (
          <div style={{
            background: "#e8f8ee",
            border: "1px solid #b9e7c9",
            padding: "20px",
            borderRadius: "14px",
            marginBottom: "25px",
          }}>
            <h3 style={{ color: "#16743a" }}>{success}</h3>
            <p>Votre code personnel de suivi :</p>
            <strong style={{ overflowWrap: "anywhere" }}>
              {trackingToken}
            </strong>
            <p>Conservez ce code pour suivre votre candidature.</p>
            <a href="/suivi" style={{
              display: "inline-block",
              background: "#155eef",
              color: "white",
              padding: "13px 18px",
              borderRadius: "10px",
              textDecoration: "none",
              fontWeight: "bold",
            }}>
              Suivre ma candidature
            </a>
          </div>
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <div style={{
            background: "white",
            borderRadius: "15px",
            padding: "30px 20px",
            textAlign: "center",
          }}>
            <h3>Aucune offre trouvée</h3>
            <p style={{ color: "#64748b" }}>
              Essayez une autre ville ou un autre mot-clé.
            </p>
          </div>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "18px",
        }}>
          {filteredJobs.map((job) => (
            <article key={job.id} style={{
              padding: "22px",
              background: "white",
              border: "1px solid #e3e9f1",
              borderRadius: "16px",
              boxShadow: "0 5px 18px rgba(20,40,70,0.04)",
            }}>
              <span style={{
                display: "inline-block",
                background: "#fff3e5",
                color: "#a95b0c",
                padding: "7px 10px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: "bold",
              }}>
                {job.contract_type || "Contrat non précisé"}
              </span>

              <h3 style={{ fontSize: "20px", margin: "16px 0 10px" }}>
                {job.title}
              </h3>

              <p style={{ color: "#52647c", margin: "7px 0" }}>
                📍 {job.city || "Ville non précisée"}
              </p>

              <p style={{
                color: "#52647c",
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
              }}>
                {job.description}
              </p>

              {job.education_level && (
                <p style={{ fontSize: "13px" }}>
                  Formation : {job.education_level}
                </p>
              )}

              {job.experience_required && (
                <p style={{ fontSize: "13px" }}>
                  Expérience : {job.experience_required}
                </p>
              )}

              <button
                onClick={() => {
                  setSelectedJob(job);
                  setError("");
                  setSuccess("");
                  setTrackingToken("");
                  setCvFile(null);
                }}
                style={{
                  ...buttonStyle,
                  width: "100%",
                  marginTop: "15px",
                }}
              >
                Postuler à cette offre
              </button>

              {selectedJob?.id === job.id && (
                <form onSubmit={submitApplication} style={{
                  marginTop: "20px",
                  padding: "15px",
                  background: "#f3f6fc",
                  borderRadius: "12px",
                }}>
                  <h3>Votre candidature</h3>

                  <input
                    required
                    placeholder="Nom et prénom"
                    value={form.applicant_name}
                    onChange={(e) => setForm({
                      ...form,
                      applicant_name: e.target.value,
                    })}
                    style={inputStyle}
                  />

                  <input
                    required
                    type="email"
                    placeholder="Adresse e-mail"
                    value={form.applicant_email}
                    onChange={(e) => setForm({
                      ...form,
                      applicant_email: e.target.value,
                    })}
                    style={inputStyle}
                  />

                  <input
                    required
                    type="tel"
                    placeholder="Numéro WhatsApp"
                    value={form.phone}
                    onChange={(e) => setForm({
                      ...form,
                      phone: e.target.value,
                    })}
                    style={inputStyle}
                  />

                  <textarea
                    required
                    placeholder="Présentez-vous et expliquez votre motivation"
                    value={form.message}
                    onChange={(e) => setForm({
                      ...form,
                      message: e.target.value,
                    })}
                    style={{ ...inputStyle, minHeight: "110px" }}
                  />

                  <div style={{
                    background: "white",
                    border: "1px solid #dce3ed",
                    padding: "14px",
                    borderRadius: "12px",
                    marginBottom: "15px",
                  }}>
                    <label style={{
                      display: "block",
                      fontWeight: "bold",
                      marginBottom: "8px",
                    }}>
                      Ajouter votre CV (facultatif)
                    </label>

                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];

                        if (!file) {
                          setCvFile(null);
                          return;
                        }

                        if (
                          file.type !== "application/pdf" ||
                          !file.name.toLowerCase().endsWith(".pdf")
                        ) {
                          setCvFile(null);
                          setError("Choisissez un fichier PDF.");
                          e.target.value = "";
                          return;
                        }

                        if (file.size > 5 * 1024 * 1024) {
                          setCvFile(null);
                          setError("Votre CV ne doit pas dépasser 5 Mo.");
                          e.target.value = "";
                          return;
                        }

                        setError("");
                        setCvFile(file);
                      }}
                      style={{ width: "100%", fontSize: "14px" }}
                    />

                    <p style={{
                      color: "#64748b",
                      fontSize: "12px",
                      marginBottom: 0,
                    }}>
                      Format PDF uniquement. Taille maximale : 5 Mo.
                    </p>

                    {cvFile && (
                      <p style={{
                        color: "#16743a",
                        fontSize: "13px",
                        overflowWrap: "anywhere",
                      }}>
                        CV sélectionné : {cvFile.name}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    style={{
                      ...buttonStyle,
                      width: "100%",
                      opacity: sending ? 0.6 : 1,
                    }}
                  >
                    {sending ? "Envoi en cours..." : "Envoyer ma candidature"}
                  </button>

                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => {
                      setSelectedJob(null);
                      setCvFile(null);
                      setError("");
                    }}
                    style={{
                      width: "100%",
                      padding: "12px",
                      marginTop: "8px",
                      border: "none",
                      background: "transparent",
                      color: "#52647c",
                    }}
                  >
                    Annuler
                  </button>
                </form>
              )}
            </article>
          ))}
        </div>
      </section>

      <footer style={{
        background: "#0b1f3a",
        color: "white",
        textAlign: "center",
        padding: "30px 15px",
      }}>
        <h2 style={{ margin: "0 0 8px" }}>
          JOBI<span style={{ color: "#f28b25" }}>VOIRE</span>
        </h2>

        <p style={{ color: "#cbd5e1", fontSize: "13px" }}>
          L'emploi à portée de main.
        </p>

        <nav style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "20px",
          margin: "18px 0",
        }}>
          <a href="/" style={linkStyle}>Accueil</a>
          <a href="/a-propos" style={linkStyle}>À propos</a>
          <a href="/contact" style={linkStyle}>Contact</a>
          <a href="/confidentialite" style={linkStyle}>Confidentialité</a>
        </nav>

        <p style={{ color: "#94a3b8", fontSize: "12px" }}>
          © 2026 JOBIVOIRE - Tous droits réservés.
        </p>
      </footer>
    </main>
  );
}
