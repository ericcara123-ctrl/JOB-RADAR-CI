
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ConnexionCandidat() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${url}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            apikey: key,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.msg || data.message || data.error_description || "Connexion impossible."
        );
      }

      localStorage.setItem("candidate_token", data.access_token);
      localStorage.setItem("candidate_user", JSON.stringify(data.user));

      router.push("/candidat/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7fb",
      padding: "35px 6%",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        maxWidth: "450px",
        margin: "auto",
        background: "white",
        padding: "25px",
        borderRadius: "12px"
      }}>
        <h1 style={{ color: "#0b1f3a" }}>JOBIVOIRE</h1>
        <h2>Connexion candidat</h2>

        <form onSubmit={handleLogin}>
          <input
            required
            type="email"
            placeholder="Adresse e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={fieldStyle}
          />

          <input
            required
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
              fontWeight: "bold"
            }}
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <p>
          Pas encore de compte ?{" "}
          <a href="/candidat/inscription">Créer un compte</a>
        </p>

        <a href="/">Retour à l'accueil</a>
      </div>
    </main>
  );
}

const fieldStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "13px",
  marginBottom: "13px",
  border: "1px solid #ccc",
  borderRadius: "8px",
  fontSize: "15px"
};
