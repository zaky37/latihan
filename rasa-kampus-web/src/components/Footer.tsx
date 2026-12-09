export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="text-center">
        <p className="text-lg font-semibold mb-1">Rasa Kampus</p>
        <p className="text-sm opacity-80">Direktori kuliner di sekitar Kampus Teknik Universitas Hasanuddin, Gowa.</p>
        <p className="text-xs opacity-60 mt-3">&copy; {year} Rasa Kampus. All rights reserved.</p>
      </div>
    </footer>
  );
}
