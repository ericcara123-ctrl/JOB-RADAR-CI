export const metadata = {
  title: "JOBIVOIRE",
  description: "L'emploi à portée de main en Côte d'Ivoire.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, fontFamily: "Arial, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
