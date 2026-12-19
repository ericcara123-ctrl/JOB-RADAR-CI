
"use client";

const tarifs = [
  {
    nom: "Publication classique",
    prix: "GRATUIT",
    duree: "Sans frais",
    description: "Publiez vos offres d'emploi gratuitement.",
  },
  {
    nom: "Offre sponsorisée",
    prix: "2 000 FCFA",
    duree: "7 jours",
    description: "Mettez votre offre en avant pour attirer davantage de candidats.",
    vedette: true,
  },
];

const paiements = [
  { nom: "MTN Money", numero: "+225 0586317373" },
  { nom: "Wave", numero: "+225 0170514727" },
  { nom: "Orange Money", numero: "+225 0716333719" },
];

export default function TarifsPage() {
  const whatsapp = "2250170514727";
  const message = encodeURIComponent(
    "Bonjour JOBIVOIRE, je viens d'effectuer un paiement pour sponsoriser une offre d'emploi. Voici ma preuve de paiement."
  );

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f5f7fb",
      padding: "35px 16px",
      color: "#172033",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ maxWidth: "850px", margin: "auto" }}>
        <div style={{ textAlign: "center", marginBottom: "35px" }}>
          <h1 style={{ color: "#123c75", fontSize: "32px" }}>
            Nos tarifs
          </h1>
          <p>Choisissez la formule adaptée à votre recrutement.</p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "18px"
        }}>
          {tarifs.map((tarif) => (
            <section key={tarif.nom} style={{
              background: "white",
              padding: "25px",
              borderRadius: "16px",
              border: tarif.vedette ? "2px solid #167044" : "1px solid #ddd",
              boxShadow: "0 4px 15px rgba(0,0,0,0.05)"
            }}>
              {tarif.vedette && (
                <p style={{ color: "#167044", fontWeight: "bold" }}>
                  OFFRE DE LANCEMENT
                </p>
              )}
              <h2>{tarif.nom}</h2>
              <h3 style={{ color: "#167044", fontSize: "27px" }}>
                {tarif.prix}
              </h3>
              <p><strong>Durée :</strong> {tarif.duree}</p>
              <p>{tarif.description}</p>
            </section>
          ))}
        </div>

        <section style={{
          background: "white",
          padding: "24px",
          borderRadius: "16px",
          marginTop: "25px"
        }}>
          <h2>Moyens de paiement</h2>
          <p>Pour une offre sponsorisée, effectuez le paiement sur l'un des numéros suivants :</p>

          {paiements.map((p) => (
            <p key={p.nom} style={{
              padding: "12px",
              background: "#f5f7fb",
              borderRadius: "8px"
            }}>
              <strong>{p.nom} :</strong> {p.numero}
            </p>
          ))}

          <p style={{ fontSize: "14px", color: "#555" }}>
            Après le paiement, envoyez votre preuve sur WhatsApp.
            La sponsorisation sera activée après vérification.
          </p>

          <a
            href={`https://wa.me/${whatsapp}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "block",
              textAlign: "center",
              background: "#167044",
              color: "white",
              padding: "16px",
              borderRadius: "10px",
              textDecoration: "none",
              fontWeight: "bold",
              marginTop: "20px"
            }}
          >
            Envoyer ma preuve de paiement sur WhatsApp
          </a>
        </section>

        <p style={{
          textAlign: "center",
          marginTop: "30px",
          color: "#667085",
          fontSize: "13px"
        }}>
          JOBIVOIRE — L'emploi accessible à tous en Côte d'Ivoire.
        </p>
      </div>
    </main>
  );
}
