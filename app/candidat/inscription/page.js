
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function InscriptionCandidat() {
  const router = useRouter();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const signup = await fetch(`${url}/auth/v1/signup`, {
        method: "POST",
        headers: {
          apikey: key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });

      const signupData = await signup.json();

      if (!signup.ok) {
        throw new Error(
          signupData.msg || signupData.message || signupData.error_description || "Inscription impossible."
        );
      }

      const user = signupData.user;

      if (!user) {
        throw new Error("Compte créé, mais utilisateur introuvable.");
      }

      if (!signupData.access_token) {
        setMessage("Compte créé. Vérifie ton e-mail pour confirmer ton adresse, puis connecte-toi.");
        return;
      }

      const profile = await fetch(`${url}/rest/v1/candidates`, {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${signupData.access_token}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          user_id: user.id,
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          city: form.city,
        }),
      });

      if (!profile.ok) {
        throw new Error(await profile.text());
      }

      setMessage("Inscription réussie !");

      setTimeout(() => {
        router.push("/candidat/connexion");
      }, 1500);

    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  const fieldStyle = {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    marginBottom: "13px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontSize: "15px",
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7fb",
      padding: "35px 6%",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{
        maxWidth: "480px",
        margin: "auto",
        background: "white",
        padding: "25px",
        borderRadius: "12px",
      }}>
        <h1 style={{ color: "#0b1f3a" }}>JOBIVOIRE</h1>
        <h2>Créer un compte candidat</h2>
        <p>Inscris-toi pour retrouver tes candidatures.</p>

        <form onSubmit={handleSubmit}>
          <input
            required
            placeholder="Nom et prénom"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            style={fieldStyle}
          />

          <input
            required
            type="email"
            placeholder="Adresse e-mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            style={fieldStyle}
          />

          <input
            required
            type="tel"
            placeholder="Numéro de téléphone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            style={fieldStyle}
          />

          <input
            required
            placeholder="Ville"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            style={fieldStyle}
          />

          <input
            required
            type="password"
            minLength={6}
            placeholder="Mot de passe (6 caractères minimum)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            style={fieldStyle}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: "#155eef",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: "bold",
            }}
          >
            {loading ? "Inscription..." : "Créer mon compte"}
          </button>
        </form>

        {message && <p>{message}</p>}

        <p>
          Déjà inscrit ? <a href="/candidat/connexion">Se connecter</a>
        </p>

        <a href="/">Retour à l'accueil</a>
      </div>
    </main>
  );
}
