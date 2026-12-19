
"use client";

export default function ContactPage() {
  const phone = "2250170514727";

  return (
    <main style={{
      maxWidth: "800px",
      margin: "40px auto",
      padding: "24px",
      fontFamily: "Arial, sans-serif",
      color: "#222"
    }}>
      <h1>Contactez JOBIVOIRE</h1>

      <p>
        Vous avez une question concernant une offre d'emploi,
        une candidature ou un recrutement ?
        Notre équipe est à votre écoute.
      </p>

      <section style={{
        padding: "24px",
        border: "1px solid #ddd",
        borderRadius: "12px",
        marginTop: "25px"
      }}>
        <h2>Contact WhatsApp</h2>
        <p>Notre équipe est disponible sur WhatsApp.</p>

        <a
          href={`https://wa.me/${phone}?text=Bonjour%20JOBIVOIRE`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            background: "#128C7E",
            color: "white",
            padding: "14px 22px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "bold"
          }}
        >
          Nous contacter sur WhatsApp
        </a>

        <p style={{ marginTop: "18px" }}>
          Téléphone : 01 70 51 47 27
        </p>
      </section>

      <p style={{ marginTop: "30px", color: "#666" }}>
        JOBIVOIRE — L'emploi accessible à tous en Côte d'Ivoire.
      </p>
    </main>
  );
}
