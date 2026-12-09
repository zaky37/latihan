import { useState, useMemo, useEffect, useRef, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import dummyWarung, { dummyMenus } from "../data/dummyWarung";

interface CarouselController {
  cleanup: () => void;
  go: (delta: number) => void;
  goTo: (index: number) => void;
  consumeDragged: () => boolean;
}

/* ============================================================
   CAROUSEL LOGIC
   ============================================================ */
function initCarousel(
  viewport: HTMLElement,
  onActiveChange?: (index: number) => void
): CarouselController {
  const AUTOPLAY_MS = 3000;
  const GAP = 46;
  const TRACK_H = 440;
  const MIN_SCALE = 0.7;

  const SIZES = [
    { name: "large",  w: 347, h: 440 },
    { name: "medium", w: 300, h: 380 },
    { name: "small",  w: 268, h: 340 },
    { name: "small",  w: 268, h: 340 },
  ] as const;
  const LAST = SIZES.length - 1;

  const noop: CarouselController = {
    cleanup: () => {},
    go: () => {},
    goTo: () => {},
    consumeDragged: () => false,
  };

  const track = viewport.querySelector(".carousel-track");
  if (!track) return noop;
  const cards = Array.from(track.children) as HTMLElement[];
  const n = cards.length;
  if (n === 0) return noop;

  const half = Math.floor(n / 2);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let active = half;
  const lastOffset: (number | null)[] = new Array(n).fill(null);

  const sizeOf = (offset: number) => SIZES[Math.min(Math.abs(offset), LAST)];

  function leftOf(offset: number): number {
    const centerW = SIZES[0].w;
    if (offset === 0) return -centerW / 2;
    const steps = Math.abs(offset);
    if (offset > 0) {
      let right = centerW / 2;
      let left = 0;
      for (let k = 1; k <= steps; k++) {
        left = right + GAP;
        right = left + sizeOf(k).w;
      }
      return left;
    }
    let left = -centerW / 2;
    for (let k = 1; k <= steps; k++) {
      left = left - GAP - sizeOf(k).w;
    }
    return left;
  }

  function render() {
    cards.forEach((card, i) => {
      const offset = ((i - active + n + half) % n) - half;
      const abs = Math.abs(offset);
      const size = sizeOf(offset);
      const hidden = abs > LAST;

      const jumped = lastOffset[i] !== null && Math.abs(offset - lastOffset[i]!) > 1;
      if (jumped) card.classList.add("no-anim");

      card.style.left = `${leftOf(offset)}px`;
      card.style.top = `${(TRACK_H - size.h) / 2}px`;
      card.style.width = `${size.w}px`;
      card.style.height = `${size.h}px`;
      card.style.zIndex = String(Math.max(0, 10 - abs));

      card.dataset.size = size.name;
      card.dataset.offset = String(offset);
      card.dataset.outer = String(abs === LAST);
      card.dataset.hidden = String(hidden);

      card.tabIndex = hidden ? -1 : 0;
      card.setAttribute("aria-hidden", String(hidden));
      if (offset === 0) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");

      if (jumped) {
        void card.offsetWidth;
        card.classList.remove("no-anim");
      }
      lastOffset[i] = offset;
    });
  }

  function fit() {
    const scale = Math.min(1, Math.max(MIN_SCALE, (viewport.clientWidth * 0.7) / SIZES[0].w));
    viewport.style.setProperty("--s", scale.toFixed(3));
  }

  let timer: ReturnType<typeof setInterval> | null = null;
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const start = () => {
    stop();
    if (!AUTOPLAY_MS || reducedMotion || n < 2) return;
    timer = setInterval(() => { if (!document.hidden) go(1); }, AUTOPLAY_MS);
  };
  const restartAutoplay = () => {
    stop();
    if (!viewport.matches(":hover")) start();
  };

  function go(delta: number, isUserAction = false) {
    if (!delta) return;
    active = (((active + delta) % n) + n) % n;
    render();
    onActiveChange?.(active);
    if (isUserAction) restartAutoplay();
  }

  function goTo(targetIndex: number) {
    const normalized = ((targetIndex % n) + n) % n;
    if (normalized === active) return;
    active = normalized;
    render();
    onActiveChange?.(active);
    restartAutoplay();
  }

  let startX: number | null = null;
  let dragged = false;

  const onPointerDown = (e: Event) => { startX = (e as PointerEvent).clientX; dragged = false; stop(); };
  const onPointerUp = (e: Event) => {
    if (startX === null) return;
    const dx = (e as PointerEvent).clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) { dragged = true; go(dx < 0 ? 1 : -1, true); }
    else if (!viewport.matches(":hover")) { start(); }
  };
  const onPointerCancel = () => { startX = null; };

  const onKeyDown = (e: Event) => {
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowLeft") { ke.preventDefault(); go(-1, true); }
    else if (ke.key === "ArrowRight") { ke.preventDefault(); go(1, true); }
    else if (ke.key === "Enter" || ke.key === " ") {
      const card = (ke.target as Element).closest(".menu-card") as HTMLElement | null;
      if (card && card.dataset.offset !== "0") { ke.preventDefault(); go(Number(card.dataset.offset), true); }
    }
  };

  viewport.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerCancel);
  viewport.addEventListener("keydown", onKeyDown);
  viewport.addEventListener("mouseenter", stop);
  viewport.addEventListener("mouseleave", start);
  viewport.addEventListener("focusin", stop);
  viewport.addEventListener("focusout", start);

  const ro = new ResizeObserver(fit);
  ro.observe(viewport);

  fit();
  render();
  onActiveChange?.(active);
  void viewport.offsetWidth;
  viewport.classList.add("is-ready");
  start();

  return {
    cleanup: () => {
      stop();
      ro.disconnect();
      viewport.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      viewport.removeEventListener("keydown", onKeyDown);
      viewport.removeEventListener("mouseenter", stop);
      viewport.removeEventListener("mouseleave", start);
      viewport.removeEventListener("focusin", stop);
      viewport.removeEventListener("focusout", start);
    },
    go: (delta: number) => go(delta, true),
    goTo,
    consumeDragged: () => {
      if (!dragged) return false;
      dragged = false;
      return true;
    },
  };
}

/* ============================================================
   HOME PAGE
   ============================================================ */
const KATEGORI_LIST = [
  "Semua",
  "Masakan Rumahan",
  "Ayam Geprek",
  "Mie dan Bakso",
  "Kopi & Nongkrong",
  "Camilan",
] as const;

const formatRupiah = (harga: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(harga);

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [showAllMenus, setShowAllMenus] = useState(false);
  const [activeSlide, setActiveSlide] = useState(3);
  const navigate = useNavigate();
  const carouselRef = useRef<HTMLElement>(null);
  const carouselCtrlRef = useRef<CarouselController | null>(null);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search");
    }
  };

  // Filter menu makanan di bawah filter bar (hanya dipengaruhi filter bar kategori)
  const filteredMenus = useMemo(() => {
    return dummyMenus.filter(
      (m) => selectedCategory === "Semua" || m.kategori === selectedCategory
    );
  }, [selectedCategory]);

  // Daftar tempat makan (8 card, tidak terpengaruh filter bar kategori menu)
  const filteredPlaces = useMemo(() => {
    return dummyWarung.slice(0, 8);
  }, []);

  // 7 slot carousel dari dummyWarung
  const carouselItems = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => dummyWarung[i % dummyWarung.length]);
  }, []);

  // Default 8 menu (2 baris x 4), klik Selengkapnya -> 16 menu (4 baris x 4)
  const displayedMenus = showAllMenus ? filteredMenus.slice(0, 16) : filteredMenus.slice(0, 8);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const ctrl = initCarousel(el, setActiveSlide);
    carouselCtrlRef.current = ctrl;
    return () => {
      ctrl.cleanup();
      carouselCtrlRef.current = null;
    };
  }, [carouselItems]);

  return (
    <div className="home">
      <main>
        {/* PENCARIAN */}
        <section className="search-section" aria-labelledby="search-title">
          <h1 id="search-title">Mau makan apa hari ini?</h1>
          <form className="search-box" onSubmit={handleSearchSubmit} role="search">
            <span className="search-icon" aria-hidden="true"></span>
            <input
              type="search"
              placeholder="cari menu atau nama tempat makan"
              aria-label="Cari menu atau nama tempat makan"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="search-submit-btn">
              Cari
            </button>
          </form>
        </section>

        {/* CAROUSEL */}
        <section
          className="menu-carousel"
          ref={carouselRef}
          aria-label="Rekomendasi warung"
          aria-roledescription="carousel"
        >
          <div className="carousel-track">
            {carouselItems.map((item, idx) => (
              <article
                key={`${item.id}-${idx}`}
                className="card menu-card"
                onClick={(e) => {
                  if (carouselCtrlRef.current?.consumeDragged()) return;
                  const offset = Number(e.currentTarget.dataset.offset ?? 0);
                  if (offset !== 0) {
                    carouselCtrlRef.current?.go(offset);
                  } else {
                    navigate(`/warung/${item.id}`);
                  }
                }}
                role="button"
                aria-label={item.nama}
              >
                <div className="card-image">
                  <img src={item.gambar} alt={item.nama} loading="lazy" />
                </div>
                <div className="card-copy">
                  <h3>{item.nama}</h3>
                  <p className="place-name">{item.kategori}</p>
                  {item.caption && <p className="caption">{item.caption}</p>}
                  <div className="rating" aria-label="Lima bintang">★★★★★</div>
                  {item.alamat && <p className="address">{item.alamat}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* KONTROL CAROUSEL */}
        <div className="carousel-controls" role="group" aria-label="Kontrol geser carousel menu">
          <button
            type="button"
            className="carousel-btn"
            onClick={() => carouselCtrlRef.current?.go(-1)}
            aria-label="Geser menu ke kiri"
            title="Geser ke kiri"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <div className="carousel-dots" role="tablist" aria-label="Pilih kartu menu">
            {carouselItems.map((item, idx) => (
              <button
                key={`dot-${item.id}-${idx}`}
                type="button"
                role="tab"
                aria-selected={activeSlide === idx}
                aria-label={`Tampilkan ${item.nama} (${idx + 1} dari ${carouselItems.length})`}
                className={`carousel-dot${activeSlide === idx ? " active" : ""}`}
                onClick={() => carouselCtrlRef.current?.goTo(idx)}
              />
            ))}
          </div>

          <button
            type="button"
            className="carousel-btn"
            onClick={() => carouselCtrlRef.current?.go(1)}
            aria-label="Geser menu ke kanan"
            title="Geser ke kanan"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>

        {/* JUDUL EKSPLORASI */}
        <h2 className="explore-title" id="explore-title">
          Apa yang bisa diexplore disekitaran Kampus Teknik Unhas?
        </h2>

        {/* KATEGORI / FILTER BAR */}
        <nav className="categories" aria-label="Kategori makanan">
          {KATEGORI_LIST.map((cat) => (
            <button
              key={cat}
              type="button"
              className={selectedCategory === cat ? "active" : ""}
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </nav>

        {/* GRID MENU MAKANAN (8 card = 2x4, Selengkapnya -> 16 card = 4x4) */}
        <section className="places-grid" aria-labelledby="explore-title">
          {displayedMenus.map((menu) => (
            <article
              key={menu.id}
              className="card place-card"
              onClick={() => navigate(`/menu/${menu.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter") navigate(`/menu/${menu.id}`); }}
              aria-label={`${menu.nama} di ${menu.warungNama}`}
            >
              <div className="card-image">
                <img src={menu.gambar} alt={menu.nama} loading="lazy" />
                <span className="card-badge">{formatRupiah(menu.harga)}</span>
              </div>
              <div className="card-copy">
                <h3>{menu.nama}</h3>
                <p className="place-name">{menu.warungNama}</p>
                <p className="caption">{menu.caption}</p>
                <div className="rating" aria-label="Lima bintang">★★★★★</div>
                <p className="address">{menu.alamat}</p>
              </div>
            </article>
          ))}
          {filteredMenus.length === 0 && (
            <p style={{ gridColumn: "1/-1", textAlign: "center", color: "#64748b", padding: "40px 0" }}>
              Tidak ada menu makanan yang cocok dengan pencarian/filter ini.
            </p>
          )}
        </section>

        {/* TOMBOL SELENGKAPNYA (MENU MAKANAN) */}
        {filteredMenus.length > 8 && (
          <button
            className="show-all"
            type="button"
            onClick={() => setShowAllMenus((prev) => !prev)}
          >
            {showAllMenus ? "Tampilkan Lebih Sedikit" : "Selengkapnya"}
          </button>
        )}

        {/* JUDUL DAFTAR TEMPAT MAKAN */}
        <h2 className="explore-title explore-title--places" id="places-title">
          Daftar Tempat Makan di Sekitar Kampus
        </h2>

        {/* GRID TEMPAT MAKAN (8 card = 2x4) */}
        <section className="places-grid" aria-labelledby="places-title">
          {filteredPlaces.map((warung) => (
            <article
              key={warung.id}
              className="card place-card"
              onClick={() => navigate(`/warung/${warung.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter") navigate(`/warung/${warung.id}`); }}
              aria-label={warung.nama}
            >
              <div className="card-image">
                <img src={warung.gambar} alt={warung.nama} loading="lazy" />
              </div>
              <div className="card-copy">
                <h3>{warung.nama}</h3>
                {warung.caption && <p className="caption">{warung.caption}</p>}
                <div className="rating" aria-label="Lima bintang">★★★★★</div>
                {warung.alamat && <p className="address">{warung.alamat}</p>}
              </div>
            </article>
          ))}
          {filteredPlaces.length === 0 && (
            <p style={{ gridColumn: "1/-1", textAlign: "center", color: "#64748b", padding: "40px 0" }}>
              Tidak ada tempat makan yang cocok dengan pencarian ini.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
