
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function ProfilEntreprise() {
  const router = useRouter();

  const [company, setCompany] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    description: ""
  });

  const [message, setMessage] = useState("Chargement...");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData?.session?.user;

    if (!user) {
      router.replace("/recruteur/connexion");
      return;
    }

    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      setMessage("Erreur : " + error.message);
    } else if (data) {
      setCompany({
        name: data.name || "",
        email: data.email || user.email || "",
        phone: data.phone || "",
        city: data.city || "",
        description: data.description || ""
      });
      setMessage("");
    } else {
      setMessage("Profil entreprise introuvable.");
    }

    setLoading(false);
  }

  function changeField(e) {
    setCompany({
      ...company,
      [e.target.name]: e.target.value
    });
  }

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("Enregistrement...");

    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData?.session?.user;

    if (!user) {
      router.replace("/recruteur/connexion");
      return;
    }

    const { error } = await supabase
      .from("companies")
      .update({
        name: company.name,
        phone: company.phone,
        city: company.city,
        description: company.description
      })
      .eq("user_id", user.id);

    if (error) {
      setMessage("Erreur : " + error.message);
    } else {
      setMessage("Profil entreprise mis à jour avec succès !");
    }

    setSaving(false);
  }

  if (loading) {
    return <main style={{ padding: 20 }}>Chargement...</main>;
  }

  return (
    <main style={{
      maxWidth: 600,
      margin: "auto",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <h1>JOBIVOIRE</h1>
      <h2>Profil entreprise</h2>

      <form onSubmit={saveProfile}>
        {[
          ["name", "Nom de l'entreprise"],
          ["email", "E-mail"],
          ["phone", "Téléphone"],
          ["city", "Ville"]
        ].map(([name, label]) => (
          <div key={name} style={{ marginBottom: 15 }}>
            <label>{label}</label>
            <input
              name={name}
              value={company[name]}
              onChange={changeField}
              disabled={name === "email"}
              required={name !== "email"}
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

        <label>Description de l'entreprise</label>
        <textarea
          name="description"
          value={company.description}
          onChange={changeField}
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
          {saving ? "Enregistrement..." : "Enregistrer les modifications"}
        </button>
      </form>

      <p>{message}</p>

      <button
        onClick={() => router.push("/recruteur/dashboard")}
        style={{ padding: 12 }}
      >
        Retour au tableau de bord
      </button>
    </main>
  );
}
