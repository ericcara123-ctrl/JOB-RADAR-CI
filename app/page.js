export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7fb",
      padding: "30px 18px",
      color: "#172554"
    }}>
      <header style={{
        background: "#ffffff",
        padding: "20px",
        borderRadius: "16px",
        textAlign: "center"
      }}>
        <h1 style={{ color: "#0b6bcb", fontSize: "32px" }}>
          JOBIVOIRE
        </h1>
        <p>L'emploi à portée de main.</p>
      </header>

      <section style={{
        textAlign: "center",
        padding: "55px 10px"
      }}>
        <h2>Trouvez votre prochain emploi en Côte d'Ivoire</h2>
        <p>Découvrez des opportunités près de chez vous.</p>

        <input
          placeholder="Quel emploi recherchez-vous ?"
          style={{
            width: "90%",
            padding: "15px",
            borderRadius: "10px",
            border: "1px solid #ccc",
            marginTop: "15px"
          }}
        />

        <button style={{
          display: "block",
          width: "100%",
          padding: "15px",
          marginTop: "15px",
          background: "#0b6bcb",
          color: "white",
          border: "none",
          borderRadius: "10px",
          fontSize: "16px"
        }}>
          Rechercher un emploi
        </button>
      </section>

      <section style={{
        background: "white",
        padding: "22px",
        borderRadius: "16px",
        textAlign: "center"
      }}>
        <h2>Vous recrutez ?</h2>
        <p>Publiez vos offres et trouvez vos futurs collaborateurs.</p>
        <button style={{
          padding: "13px 20px",
          background: "#16a34a",
          color: "white",
          border: "none",
          borderRadius: "10px"
        }}>
          Publier une offre
        </button>
      </section>

      <footer style={{
        textAlign: "center",
        padding: "30px 10px",
        color: "#64748b"
      }}>
        © 2026 JOBIVOIRE
      </footer>
    </main>
  );
}
