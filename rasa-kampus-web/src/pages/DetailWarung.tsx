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

export default function DetailWarung() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const warung = dummyWarung.find((w) => String(w.id) === id);
  const warungMenus = warung
    ? dummyMenus.filter((m) => m.warungId === warung.id)
    : [];
  const popularMenus = warungMenus.filter((m) => m.populer);

  if (!warung) {
    return (
      <div className="detail-page">
        <div className="detail-container">
          <Link to="/" className="detail-back-btn">
            ← Kembali ke Beranda
          </Link>
          <div className="detail-card" style={{ textAlign: "center", padding: "56px 24px" }}>
            <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>
              Warung tidak ditemukan
            </h1>
            <p style={{ color: "#64748b" }}>ID warung: {id}</p>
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

        {/* 1. PROFIL TEMPAT MAKAN */}
        <section className="detail-card" aria-label="Profil tempat makan">
          <img src={warung.gambar} alt={warung.nama} className="detail-hero-img" />

          <div className="detail-badges">
            <span className="detail-badge">{warung.kategori}</span>
            {warung.jarak && (
              <span className="detail-badge detail-badge--subtle">📍 {warung.jarak}</span>
            )}
          </div>

          <h1 className="detail-title">{warung.nama}</h1>

          {warung.alamat && (
            <p className="detail-address">📍 {warung.alamat}</p>
          )}
          {warung.jamBuka && (
            <p className="detail-hours">🕒 Jam Buka: {warung.jamBuka}</p>
          )}

          <p className="detail-lead">{warung.deskripsi ?? warung.caption}</p>

          {warung.fasilitas && warung.fasilitas.length > 0 && (
            <div className="detail-facilities">
              {warung.fasilitas.map((fas) => (
                <span key={fas} className="facility-pill">
                  ✓ {fas}
                </span>
              ))}
            </div>
          )}

          <div className="detail-meta-row">
            <span className="detail-stars">★★★★★</span>
            <span className="detail-rating-text">{warung.rating.toFixed(1)} / 5.0</span>
            <span className="detail-price">Mulai {formatRupiah(warung.harga)}</span>
          </div>
        </section>

        {/* 2. MENU POPULER */}
        {popularMenus.length > 0 && (
          <section className="detail-card" aria-label="Menu populer">
            <h2 className="detail-section-title">Menu Populer</h2>
            <p className="detail-section-sub">
              Menu paling sering dipesan mahasiswa di {warung.nama}
            </p>

            <div className="detail-menu-grid">
              {popularMenus.map((menu) => (
                <article
                  key={`pop-${menu.id}`}
                  className="card place-card"
                  onClick={() => navigate(`/menu/${menu.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter") navigate(`/menu/${menu.id}`); }}
                  aria-label={menu.nama}
                >
                  <div className="card-image">
                    <img src={menu.gambar} alt={menu.nama} loading="lazy" />
                    <span className="card-badge">{formatRupiah(menu.harga)}</span>
                  </div>
                  <div className="card-copy">
                    <h3>{menu.nama}</h3>
                    <p className="caption">{menu.caption}</p>
                    <div className="rating" aria-label="Lima bintang">★★★★★</div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 3. SELURUH MENU */}
        <section className="detail-card" aria-label="Seluruh menu">
          <h2 className="detail-section-title">Seluruh Menu</h2>
          <p className="detail-section-sub">
            Daftar lengkap menu yang tersedia di {warung.nama}
          </p>

          {warungMenus.length > 0 ? (
            <div className="detail-menu-grid">
              {warungMenus.map((menu) => (
                <article
                  key={`all-${menu.id}`}
                  className="card place-card"
                  onClick={() => navigate(`/menu/${menu.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter") navigate(`/menu/${menu.id}`); }}
                  aria-label={menu.nama}
                >
                  <div className="card-image">
                    <img src={menu.gambar} alt={menu.nama} loading="lazy" />
                    <span className="card-badge">{formatRupiah(menu.harga)}</span>
                  </div>
                  <div className="card-copy">
                    <h3>{menu.nama}</h3>
                    <p className="caption">{menu.caption}</p>
                    <div className="rating" aria-label="Lima bintang">★★★★★</div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p style={{ color: "#64748b", marginTop: "12px" }}>
              Belum ada data menu untuk warung ini.
            </p>
          )}
        </section>

        {/* 4. RATING & ULASAN TEMPAT MAKAN (PALING BAWAH) */}
        <UlasanSection
          key={`ulasan_warung_${warung.id}`}
          storageKey={`ulasan_warung_${warung.id}`}
          baseRating={warung.rating}
          initialReviews={warung.ulasanAwal ?? []}
          judul={`Rating & Ulasan ${warung.nama}`}
        />
      </div>
    </div>
  );
}
