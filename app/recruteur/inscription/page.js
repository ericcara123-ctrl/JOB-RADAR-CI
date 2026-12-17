
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function InscriptionRecruteur() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    city: "",
    phone: "",
    description: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function register(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password
    });

    if (error) {
      setMessage("Erreur : " + error.message);
      setLoading(false);
      return;
    }

    if (!data.user) {
      setMessage("Inscription impossible. Réessaie.");
      setLoading(false);
      return;
    }

    if (!data.session) {
      setMessage(
        "Compte créé. Vérifie ton e-mail pour confirmer ton inscription, puis connecte-toi."
      );
      setLoading(false);
      return;
    }

    const { error: companyError } = await supabase
      .from("companies")
      .insert([{
        user_id: data.user.id,
        name: form.name,
        email: form.email,
        city: form.city,
        phone: form.phone,
        description: form.description
      }]);

    if (companyError) {
      setMessage(
        "Compte créé, mais profil entreprise non enregistré : " +
        companyError.message
      );
    } else {
      setMessage("Inscription réussie ! Ton compte entreprise est créé.");
    }

    setLoading(false);
  }

  return (
    <main style={{
      maxWidth: 550,
      margin: "auto",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <h1>JOBIVOIRE</h1>
      <h2>Créer un compte entreprise</h2>
      <p>Inscris ton entreprise pour recruter sur JOBIVOIRE.</p>

      <form onSubmit={register}>
        {[
          ["name", "Nom de l'entreprise", "text"],
          ["email", "Adresse e-mail", "email"],
          ["password", "Mot de passe (8 caractères minimum)", "password"],
          ["city", "Ville", "text"],
          ["phone", "Téléphone / WhatsApp", "tel"]
        ].map(([name, label, type]) => (
          <div key={name} style={{ marginBottom: 15 }}>
            <label>{label}</label>
            <input
              name={name}
              type={type}
              value={form[name]}
              onChange={change}
              required
              minLength={name === "password" ? 8 : undefined}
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
          value={form.description}
          onChange={change}
          rows={4}
          required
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
          disabled={loading}
          style={{ padding: 14, marginTop: 20, width: "100%" }}
        >
          {loading ? "Inscription..." : "Créer mon compte"}
        </button>
      </form>

      <p>{message}</p>
    </main>
  );
}
