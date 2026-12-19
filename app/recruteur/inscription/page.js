
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function InscriptionRecruteur() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function register(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          company_name: name,
          city,
          phone
        }
      }
    });

    if (error) {
      setMessage("Erreur : " + error.message);
      setLoading(false);
      return;
    }

    setMessage(
      "Compte créé ! Vérifie ton e-mail pour confirmer ton inscription, puis connecte-toi."
    );
    setLoading(false);
  }

  return (
    <main style={{
      maxWidth: 450,
      margin: "auto",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <h1>JOBIVOIRE</h1>
      <h2>Créer un compte entreprise</h2>
      <p>Inscris ton entreprise pour publier des offres d'emploi.</p>

      <form onSubmit={register}>
        <label>Nom de l'entreprise</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={style}
        />

        <label>Adresse e-mail</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={style}
        />

        <label>Mot de passe (6 caractères minimum)</label>
        <input
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={style}
        />

        <label>Ville</label>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          required
          style={style}
        />

        <label>Téléphone</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={style}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: 14,
            width: "100%",
            marginTop: 15
          }}
        >
          {loading ? "Création en cours..." : "Créer mon compte"}
        </button>
      </form>

      <p>{message}</p>

      <p>
        Déjà inscrit ?{" "}
        <a href="/recruteur/connexion">Se connecter</a>
      </p>
    </main>
  );
}

const style = {
  display: "block",
  width: "100%",
  padding: 12,
  margin: "8px 0 16px",
  boxSizing: "border-box"
};
