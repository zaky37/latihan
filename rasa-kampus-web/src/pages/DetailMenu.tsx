import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import dummyWarung, { dummyMenus } from "../data/dummyWarung";
import UlasanSection from "../components/UlasanSection";

const formatRupiah = (harga: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(harga);

export default function DetailMenu() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const menu = dummyMenus.find((m) => String(m.id) === id);
  const warung = menu ? dummyWarung.find((w) => w.id === menu.warungId) : undefined;

  if (!menu) {
    return (
      <div className="detail-page">
        <div className="detail-container">
          <Link to="/" className="detail-back-btn">
            ← Kembali ke Beranda
          </Link>
          <div className="detail-card" style={{ textAlign: "center", padding: "56px 24px" }}>
            <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>
              Menu tidak ditemukan
            </h1>
            <p style={{ color: "#64748b" }}>ID menu: {id}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-container">
        <Link to="/" className="detail-back-btn">
          ← Kembali ke Beranda
        </Link>

        {/* Profil Menu Makanan */}
        <section className="detail-card">
          <img src={menu.gambar} alt={menu.nama} className="detail-hero-img" />

          <div className="detail-badges">
            <span className="detail-badge">{menu.kategori}</span>
            {menu.populer && <span className="detail-badge detail-badge--popular">Menu Populer</span>}
          </div>

          <h1 className="detail-title">{menu.nama}</h1>
          <p className="detail-lead">{menu.deskripsi ?? menu.caption}</p>

          <div className="detail-meta-row">
            <span className="detail-stars">★★★★★</span>
            <span className="detail-rating-text">{menu.rating.toFixed(1)} / 5.0</span>
            <span className="detail-price">{formatRupiah(menu.harga)}</span>
          </div>
        </section>

        {/* Info Singkat Tempat Makan + Tombol Kunjungi */}
        {warung && (
          <section className="detail-card mini-warung-card" aria-label="Informasi tempat makan">
            <h2 className="detail-section-title" style={{ marginBottom: "16px" }}>
              Tersedia di Tempat Makan
            </h2>

            <div className="mini-warung-body">
              <img
                src={warung.gambar}
                alt={warung.nama}
                className="mini-warung-img"
              />
              <div className="mini-warung-info">
                <h3 className="mini-warung-name">{warung.nama}</h3>
                {warung.alamat && (
                  <p className="mini-warung-address">📍 {warung.alamat}</p>
                )}
                {warung.jamBuka && (
                  <p className="mini-warung-hours">🕒 {warung.jamBuka}</p>
                )}
              </div>

              <button
                type="button"
                className="visit-warung-btn"
                onClick={() => navigate(`/warung/${warung.id}`)}
              >
                Kunjungi Tempat Makan →
              </button>
            </div>
          </section>
        )}

        {/* Rating & Ulasan Menu */}
        <UlasanSection
          key={`ulasan_menu_${menu.id}`}
          storageKey={`ulasan_menu_${menu.id}`}
          baseRating={menu.rating}
          initialReviews={menu.ulasanAwal ?? []}
          judul={`Ulasan untuk ${menu.nama}`}
        />
      </div>
    </div>
  );
}
