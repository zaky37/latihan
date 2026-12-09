import { useMemo, useEffect, useRef, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import dummyWarung, { dummyMenus } from "../data/dummyWarung";
import type { MenuMakanan, Warung } from "../types/warung";

interface SearchResultCardItem {
  key: string;
  matchType: "warung" | "menu";
  warung: Warung;
  menus: MenuMakanan[];
}

const formatRupiah = (harga: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(harga);

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlQuery = searchParams.get("q") ?? "";
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [urlQuery]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputRef.current?.value.trim() ?? "";
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const results = useMemo<SearchResultCardItem[]>(() => {
    const q = urlQuery.trim().toLowerCase();

    if (!q) {
      return dummyWarung.map((warung) => ({
        key: `warung-${warung.id}`,
        matchType: "warung" as const,
        warung,
        menus: dummyMenus.filter((m) => m.warungId === warung.id),
      }));
    }

    const items: SearchResultCardItem[] = [];

    for (const warung of dummyWarung) {
      const warungMenus = dummyMenus.filter((m) => m.warungId === warung.id);
      const isWarungMatch =
        warung.nama.toLowerCase().includes(q) ||
        (warung.alamat ?? "").toLowerCase().includes(q);

      if (isWarungMatch) {
        const sortedMenus = [...warungMenus].sort((a, b) => {
          const aMatch = a.nama.toLowerCase().includes(q) ? 1 : 0;
          const bMatch = b.nama.toLowerCase().includes(q) ? 1 : 0;
          return bMatch - aMatch;
        });
        items.push({
          key: `warung-${warung.id}`,
          matchType: "warung",
          warung,
          menus: sortedMenus,
        });
      } else {
        const matchedMenus = warungMenus.filter(
          (m) =>
            m.nama.toLowerCase().includes(q) ||
            m.caption.toLowerCase().includes(q) ||
            (m.deskripsi ?? "").toLowerCase().includes(q) ||
            m.kategori.toLowerCase().includes(q)
        );
        for (const menu of matchedMenus) {
          items.push({
            key: `menu-${menu.id}`,
            matchType: "menu",
            warung,
            menus: [menu],
          });
        }
      }
    }

    return items;
  }, [urlQuery]);

  return (
    <div className="search-results-page">
      <div className="search-results-container">
        <div className="search-results-top">
          <Link to="/" className="detail-back-btn">
            ← Kembali ke Beranda
          </Link>

          <form
            key={urlQuery}
            className="search-box search-box--results"
            onSubmit={handleSearchSubmit}
            role="search"
          >
            <span className="search-icon" aria-hidden="true"></span>
            <input
              ref={inputRef}
              type="search"
              placeholder="cari menu atau nama tempat makan"
              aria-label="Cari menu atau nama tempat makan"
              defaultValue={urlQuery}
            />
            <button type="submit" className="search-submit-btn">
              Cari
            </button>
          </form>
        </div>

        <header className="search-results-header">
          <h1 className="search-results-title">
            {urlQuery.trim()
              ? `Hasil pencarian untuk "${urlQuery.trim()}"`
              : "Semua Tempat Makan & Menu"}
          </h1>
          <p className="search-results-count">
            Ditemukan {results.length} hasil — klik card untuk melihat info tempat makan dan menu lengkapnya
          </p>
        </header>

        {results.length === 0 ? (
          <div className="detail-card search-empty-state">
            <h2>Tidak ada hasil yang cocok</h2>
            <p>
              Coba kata kunci lain seperti <strong>Ayam Geprek</strong>,{" "}
              <strong>Pallumara</strong>, <strong>Mie</strong>, atau nama warung seperti{" "}
              <strong>Bu Sari</strong>.
            </p>
          </div>
        ) : (
          <div className="search-results-list">
            {results.map((item) => (
              <article
                key={item.key}
                className="card search-result-card"
                onClick={() => navigate(`/warung/${item.warung.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(`/warung/${item.warung.id}`);
                  }
                }}
                aria-label={`${item.warung.nama} dan menu terkait`}
              >
                {/* SEBELAH KIRI: CARD TEMPAT MAKAN */}
                <div className="search-warung-panel">
                  <span className="search-panel-label">Tempat Makan</span>
                  <div className="search-warung-inner">
                    <div className="search-warung-img-wrap">
                      <img
                        src={item.warung.gambar}
                        alt={item.warung.nama}
                        loading="lazy"
                      />
                      <span className="search-warung-cat">{item.warung.kategori}</span>
                    </div>
                    <h2 className="search-warung-name">{item.warung.nama}</h2>
                    <div className="search-warung-rating">
                      <span className="rating" aria-label="Rating bintang">★★★★★</span>
                      <span className="search-rating-num">{item.warung.rating.toFixed(1)}</span>
                    </div>
                    {item.warung.alamat && (
                      <p className="search-warung-address">📍 {item.warung.alamat}</p>
                    )}
                    {item.warung.jamBuka && (
                      <p className="search-warung-hours">🕒 {item.warung.jamBuka}</p>
                    )}
                  </div>
                </div>

                {/* SEBELAH KANAN: CARD MENU MAKANAN */}
                <div className="search-menus-panel">
                  <div className="search-menus-header">
                    <span className="search-panel-label search-panel-label--menu">
                      {item.matchType === "warung"
                        ? `Menu di ${item.warung.nama} (${item.menus.length})`
                        : "Menu Makanan"}
                    </span>
                    <span className="search-open-hint">
                      Lihat Tempat Makan &amp; Menu →
                    </span>
                  </div>

                  <div
                    className={`search-menu-grid${
                      item.menus.length === 1 ? " search-menu-grid--single" : ""
                    }`}
                  >
                    {item.menus.map((menu) => (
                      <div key={menu.id} className="search-menu-subcard">
                        <div className="search-menu-img-wrap">
                          <img src={menu.gambar} alt={menu.nama} loading="lazy" />
                          <span className="card-badge">{formatRupiah(menu.harga)}</span>
                        </div>
                        <div className="search-menu-copy">
                          <h3>{menu.nama}</h3>
                          <p className="search-menu-caption">{menu.caption}</p>
                          <div className="search-menu-footer">
                            <span className="rating" aria-label="Lima bintang">★★★★★</span>
                            <span className="search-menu-cat">{menu.kategori}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
