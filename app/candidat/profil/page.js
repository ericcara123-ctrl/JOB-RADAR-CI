
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfilCandidat() {
  const router = useRouter();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    city: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  useEffect(() => {
    async function loadProfile() {
      const token = localStorage.getItem("candidate_token");
      const savedUser = localStorage.getItem("candidate_user");

      if (!token || !savedUser) {
        router.push("/candidat/connexion");
        return;
      }

      try {
        const user = JSON.parse(savedUser);

        const response = await fetch(
          `${url}/rest/v1/candidates?user_id=eq.${user.id}&select=full_name,email,phone,city`,
          {
            headers: {
              apikey: key,
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error("Impossible de charger le profil.");
        }

        if (data.length > 0) {
          setForm(data[0]);
        } else {
          setForm({
            full_name: "",
            email: user.email || "",
            phone: "",
            city: "",
          });
        }
      } catch (err) {
        setMessage(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router, url, key]);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const token = localStorage.getItem("candidate_token");
      const savedUser = JSON.parse(
        localStorage.getItem("candidate_user")
      );

      const response = await fetch(
        `${url}/rest/v1/candidates?on_conflict=user_id`,
        {
          method: "POST",
          headers: {
            apikey: key,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates,return=minimal",
          },
          body: JSON.stringify({
            user_id: savedUser.id,
            full_name: form.full_name,
            email: savedUser.email,
            phone: form.phone,
            city: form.city,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      setMessage("Profil mis à jour avec succès !");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    marginBottom: "15px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontSize: "15px",
  };

  if (loading) {
    return <p style={{ padding: "25px" }}>Chargement du profil...</p>;
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7fb",
      padding: "30px 6%",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        maxWidth: "500px",
        margin: "auto",
        background: "white",
        padding: "25px",
        borderRadius: "12px"
      }}>
        <h1 style={{ color: "#0b1f3a" }}>JOBIVOIRE</h1>
        <h2>Mon profil</h2>

        <form onSubmit={saveProfile}>
          <label>Nom et prénom</label>
          <input
            required
            style={inputStyle}
            value={form.full_name}
            onChange={(e) =>
              setForm({ ...form, full_name: e.target.value })
            }
            placeholder="Nom et prénom"
          />

          <label>Adresse e-mail</label>
          <input
            style={inputStyle}
            value={form.email}
            disabled
          />

          <label>Téléphone</label>
          <input
            required
            type="tel"
            style={inputStyle}
            value={form.phone || ""}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
            placeholder="Numéro de téléphone"
          />

          <label>Ville</label>
          <input
            required
            style={inputStyle}
            value={form.city || ""}
            onChange={(e) =>
              setForm({ ...form, city: e.target.value })
            }
            placeholder="Ta ville"
          />

          <button
            type="submit"
            disabled={saving}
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
            {saving ? "Enregistrement..." : "Enregistrer les modifications"}
          </button>
        </form>

        {message && <p>{message}</p>}

        <p>
          <a href="/candidat/dashboard">Retour au tableau de bord</a>
        </p>
      </div>
    </main>
  );
}
