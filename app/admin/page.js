
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function login(e) {
    e.preventDefault();
    setMessage("Connexion en cours...");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage("Erreur : " + error.message);
    } else {
      window.location.href = "/admin/dashboard";
    }
  }

  return (
    <main style={{
      maxWidth: "420px",
      margin: "60px auto",
      padding: "25px",
      fontFamily: "Arial",
    }}>
      <h1>JOBIVOIRE</h1>
      <h2>Connexion administrateur</h2>

      <form onSubmit={login}>
        <input
          type="email"
          placeholder="Adresse e-mail"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={field}
        />

        <input
          type="password"
          placeholder="Mot de passe"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={field}
        />

        <button type="submit" style={{
          width: "100%",
          padding: "14px",
          background: "#155eef",
          color: "white",
          border: "none",
          borderRadius: "8px",
        }}>
          Se connecter
        </button>
      </form>

      <p>{message}</p>
    </main>
  );
}

const field = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "14px",
  marginBottom: "15px",
  border: "1px solid #ccc",
  borderRadius: "8px",
};
