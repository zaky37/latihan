import { useState, useRef, type ChangeEvent, type FormEvent } from "react";
import type { Ulasan } from "../types/warung";

interface UlasanSectionProps {
  storageKey: string;
  baseRating: number;
  initialReviews?: Ulasan[];
  judul?: string;
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => reject(new Error("Gagal membaca foto"));
    reader.readAsDataURL(file);
  });
}

export default function UlasanSection({
  storageKey,
  baseRating,
  initialReviews = [],
  judul = "Rating & Ulasan",
}: UlasanSectionProps) {
  const [reviews, setReviews] = useState<Ulasan[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        return JSON.parse(saved) as Ulasan[];
      }
    } catch {
      // ignore localStorage error
    }
    return initialReviews;
  });

  const [nama, setNama] = useState("");
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState("");
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveReviews = (next: Ulasan[]) => {
    setReviews(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Mohon pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setFotoPreview(dataUrl);
      setErrorMsg("");
    } catch {
      setErrorMsg("Gagal memproses foto. Coba pilih gambar lain.");
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = komentar.trim();
    if (!trimmed && !fotoPreview) {
      setErrorMsg("Tulis komentar chat atau tambahkan foto terlebih dahulu.");
      return;
    }

    const newReview: Ulasan = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      namaPengguna: nama.trim() || "Mahasiswa FT-UH",
      rating,
      komentar: trimmed,
      foto: fotoPreview,
      waktu: "Baru saja",
    };

    saveReviews([newReview, ...reviews]);
    setKomentar("");
    setFotoPreview(undefined);
    setErrorMsg("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const averageRating =
    reviews.length > 0
      ? (
          (baseRating + reviews.reduce((acc, r) => acc + r.rating, 0)) /
          (reviews.length + 1)
        ).toFixed(1)
      : baseRating.toFixed(1);

  return (
    <section className="detail-card review-section" aria-label={judul}>
      <div className="review-header">
        <div>
          <h2 className="detail-section-title">{judul}</h2>
          <p className="review-subtitle">
            Bagikan pengalamanmu melalui chat komentar atau foto makanan
          </p>
        </div>
        <div className="review-summary-badge">
          <span className="review-summary-star">★</span>
          <span className="review-summary-score">{averageRating}</span>
          <span className="review-summary-count">({reviews.length} ulasan)</span>
        </div>
      </div>

      {/* Form Ulasan */}
      <form className="review-form" onSubmit={handleSubmit}>
        <div className="review-form-top">
          <input
            type="text"
            className="review-name-input"
            placeholder="Nama kamu (opsional)"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            aria-label="Nama pengguna"
          />

          <div className="review-star-picker" role="group" aria-label="Pilih rating bintang">
            <span className="review-star-label">Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`star-btn${star <= rating ? " active" : ""}`}
                onClick={() => setRating(star)}
                aria-label={`${star} bintang`}
                aria-pressed={star === rating}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <div className="review-chat-box">
          <textarea
            className="review-textarea"
            rows={2}
            placeholder="Tulis ulasan atau komentar chat kamu di sini..."
            value={komentar}
            onChange={(e) => {
              setKomentar(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            aria-label="Komentar ulasan"
          />

          {fotoPreview && (
            <div className="review-photo-preview-wrap">
              <img src={fotoPreview} alt="Preview foto ulasan" className="review-photo-preview" />
              <button
                type="button"
                className="review-photo-remove"
                onClick={() => {
                  setFotoPreview(undefined);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                aria-label="Hapus foto"
              >
                ✕
              </button>
            </div>
          )}

          <div className="review-chat-actions">
            <label className="review-upload-btn">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              <span>Tambah Foto</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>

            <button type="submit" className="review-submit-btn">
              Kirim Ulasan
            </button>
          </div>
        </div>

        {errorMsg && <p className="review-error">{errorMsg}</p>}
      </form>

      {/* Daftar Ulasan */}
      <div className="review-list">
        {reviews.length === 0 ? (
          <p className="review-empty">Belum ada ulasan. Jadilah yang pertama berkomentar!</p>
        ) : (
          reviews.map((item) => (
            <article key={item.id} className="review-item">
              <div className="review-avatar" aria-hidden="true">
                {item.namaPengguna.charAt(0).toUpperCase()}
              </div>
              <div className="review-bubble">
                <div className="review-meta">
                  <strong className="review-author">{item.namaPengguna}</strong>
                  <span className="review-time">{item.waktu}</span>
                </div>
                <div className="review-stars" aria-label={`${item.rating} dari 5 bintang`}>
                  {"★".repeat(item.rating)}
                  <span className="review-stars-empty">{"★".repeat(5 - item.rating)}</span>
                </div>
                {item.komentar && <p className="review-text">{item.komentar}</p>}
                {item.foto && (
                  <img
                    src={item.foto}
                    alt={`Foto ulasan oleh ${item.namaPengguna}`}
                    className="review-photo"
                    loading="lazy"
                  />
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
