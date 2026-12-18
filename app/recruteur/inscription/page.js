
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function ConnexionRecruteur() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setMessage("Erreur : " + error.message);
      setLoading(false);
      return;
    }

    const user = data.user;

    const { data: company, error: searchError } = await supabase
      .from("companies")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (searchError) {
      setMessage("Erreur de vérification : " + searchError.message);
      setLoading(false);
      return;
    }

    if (!company) {
      const metadata = user.user_metadata || {};

      const { error: insertError } = await supabase
        .from("companies")
        .insert([{
          user_id: user.id,
          name: metadata.company_name || user.email.split("@")[0],
          email: user.email,
          city: metadata.city || "Abidjan",
          phone: metadata.phone || null,
          description: metadata.description || "Profil entreprise"
        }]);

      if (insertError) {
        setMessage("Erreur de création du profil : " + insertError.message);
        setLoading(false);
        return;
      }
    }

    router.push("/recruteur/dashboard");
  }

  return (
    <main style={{
      maxWidth: 450,
      margin: "auto",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <h1>JOBIVOIRE</h1>
      <h2>Connexion recruteur</h2>
      <p>Connecte-toi pour gérer tes offres d'emploi.</p>

      <form onSubmit={login}>
        <label>Adresse e-mail</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 16px",
            boxSizing: "border-box"
          }}
        />

        <label>Mot de passe</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 16px",
            boxSizing: "border-box"
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ padding: 14, width: "100%" }}
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>

      <p>{message}</p>

      <p>
        Pas encore de compte ?{" "}
        <a href="/recruteur/inscription">
          Créer un compte entreprise
        </a>
      </p>
    </main>
  );
}
