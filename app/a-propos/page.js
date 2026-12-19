
export default function APropos() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7fb",
      color: "#14213d",
      fontFamily: "Arial, sans-serif",
      padding: "40px 20px"
    }}>
      <div style={{
        maxWidth: "900px",
        margin: "auto"
      }}>
        <a href="/" style={{
          color: "#f97316",
          textDecoration: "none",
          fontWeight: "bold"
        }}>
          ← Retour à l'accueil
        </a>

        <section style={{
          background: "#101d35",
          color: "white",
          padding: "55px 30px",
          borderRadius: "20px",
          marginTop: "25px",
          textAlign: "center"
        }}>
          <h1 style={{fontSize: "38px"}}>
            À propos de JOBIVOIRE
          </h1>
          <p style={{fontSize: "19px", lineHeight: 1.7}}>
            La plateforme qui rapproche les talents
            des opportunités professionnelles en
            Côte d'Ivoire.
          </p>
        </section>

        <section style={{padding: "30px 5px"}}>
          <h2>Notre mission</h2>
          <p style={{lineHeight: 1.8}}>
            JOBIVOIRE a pour mission de faciliter
            la recherche d'emploi et de mettre en
            relation les candidats et les recruteurs.
            Nous voulons rendre les opportunités
            professionnelles plus accessibles à tous.
          </p>

          <h2>Pour les candidats</h2>
          <p style={{lineHeight: 1.8}}>
            Consultez les offres d'emploi, recherchez
            selon votre ville et votre domaine, puis
            envoyez votre candidature directement
            depuis notre plateforme.
          </p>

          <h2>Pour les recruteurs</h2>
          <p style={{lineHeight: 1.8}}>
            Publiez vos offres, recevez les candidatures
            et gérez votre recrutement depuis votre
            espace recruteur.
          </p>

          <h2>Notre engagement</h2>
          <p style={{lineHeight: 1.8}}>
            Nous souhaitons contribuer à un marché
            de l'emploi plus accessible, plus simple
            et plus transparent en Côte d'Ivoire.
          </p>
        </section>

        <footer style={{
          textAlign: "center",
          padding: "25px",
          color: "#64748b",
          borderTop: "1px solid #ddd"
        }}>
          © {new Date().getFullYear()} JOBIVOIRE
        </footer>
      </div>
    </main>
  );
}
