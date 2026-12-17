
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadApplications() {
      const { data: userData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !userData.user) {
        setError("Connecte-toi pour accéder au tableau de bord.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setError("Impossible de charger les candidatures.");
      } else {
        setApplications(data || []);
      }

      setLoading(false);
    }

    loadApplications();
  }, []);

  return (
    <main style={{ padding: 20, fontFamily: "Arial" }}>
      <h1>JOBIVOIRE</h1>
      <h2>Tableau de bord administrateur</h2>
      <p>Gestion des candidatures</p>

      {loading && <p>Chargement...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <>
          <h3>
            Nombre de candidatures : {applications.length}
          </h3>

          {applications.length === 0 && (
            <p>Aucune candidature pour le moment.</p>
          )}

          {applications.map((app) => (
            <article
              key={app.id}
              style={{
                border: "1px solid #ddd",
                padding: 15,
                marginBottom: 12,
                borderRadius: 8
              }}
            >
              <h3>{app.applicant_name}</h3>
              <p>Email : {app.applicant_email}</p>
              <p>Téléphone : {app.phone}</p>
              <p>Message : {app.message}</p>
              <small>
                Reçue le :{" "}
                {new Date(app.created_at).toLocaleString("fr-FR")}
              </small>
            </article>
          ))}
        </>
      )}
    </main>
  );
}
