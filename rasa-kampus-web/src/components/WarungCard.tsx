import { Link } from "react-router-dom";

interface Warung {
  id: string | number;
  gambar: string;
  nama: string;
  rating: number;
  kategori: string;
  harga: number;
  caption?: string;
  alamat?: string;
}

interface WarungCardProps {
  warung: Warung;
}

export default function WarungCard({ warung }: WarungCardProps) {
  const formatRupiah = (harga: number): string => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(harga);
  };

  return (
    <article className="card place-card" tabIndex={0} aria-label={warung.nama}>
      <div className="card-image">
        <img
          src={warung.gambar}
          alt={warung.nama}
          loading="lazy"
        />
        {warung.kategori && (
          <span style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.92)',
            padding: '2px 10px',
            fontSize: '11px',
            fontWeight: 600,
            color: '#1e293b',
          }}>
            {warung.kategori}
          </span>
        )}
        <span style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          borderRadius: '999px',
          background: 'rgba(0,0,0,0.75)',
          padding: '2px 10px',
          fontSize: '11px',
          fontWeight: 600,
          color: '#ffd700',
        }}>
          ★ {warung.rating.toFixed(1)}
        </span>
      </div>
      <div className="card-copy">
        <h3>{warung.nama}</h3>
        {warung.caption && <p className="caption">{warung.caption}</p>}
        <div className="rating" aria-label="Rating bintang">★★★★★</div>
        {warung.alamat && <p className="address">{warung.alamat}</p>}
        <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, color: '#3b82f6', fontSize: '14px' }}>{formatRupiah(warung.harga)}</span>
          <Link
            to={`/warung/${warung.id}`}
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#3b82f6',
              textDecoration: 'underline',
              textUnderlineOffset: '2px',
            }}
          >
            Detail →
          </Link>
        </div>
      </div>
    </article>
  );
}
