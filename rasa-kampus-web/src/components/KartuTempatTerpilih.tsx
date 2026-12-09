import { Link } from "react-router-dom";
import type { ItemHasil } from "../types/eksplorasi";
import { formatRupiah } from "../utils/format";
import { WARNA_KATEGORI } from "../utils/kategori";
import { statusBuka } from "../utils/warungInfo";

interface KartuTempatTerpilihProps {
  item: ItemHasil;
  sekarang: number;
  onTutup: () => void;
}

export default function KartuTempatTerpilih({ item, sekarang, onTutup }: KartuTempatTerpilihProps) {
  const { warung, nomor } = item;
  const status = statusBuka(warung.jamBuka, sekarang);

  return (
    <article
      aria-label={`Tempat terpilih: ${warung.nama}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") onTutup();
      }}
      className="absolute bottom-3 left-3 right-3 z-[1000] rounded-2xl border border-slate-200 bg-white p-3 shadow-lg sm:right-auto sm:w-[24rem]"
    >
      <div className="flex gap-3">
        <img
          src={warung.gambar}
          alt=""
          loading="lazy"
          className="h-20 w-20 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base font-semibold leading-snug text-slate-900">
              <span
                aria-hidden="true"
                className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full align-middle text-xs font-semibold text-white"
                style={{ background: WARNA_KATEGORI[warung.kategori] }}
              >
                {nomor}
              </span>
              {warung.nama}
            </h2>
            <button
              type="button"
              onClick={onTutup}
              aria-label="Tutup kartu tempat"
              className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-600">
            <span>{warung.kategori}</span>
            <span>★ {warung.rating.toFixed(1)}</span>
            {status && (
              <span className={status.terbuka ? "font-semibold text-green-800" : "font-semibold text-red-800"}>
                {status.terbuka ? `Buka sampai ${status.jamTutup}` : `Tutup, buka ${status.jamBuka}`}
              </span>
            )}
          </p>
          {warung.jarak && <p className="mt-1 text-xs text-slate-600">{warung.jarak}</p>}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-blue-800">{formatRupiah(warung.harga)}</span>
        <Link
          to={`/warung/${warung.id}`}
          className="inline-flex min-h-10 items-center rounded-full bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Lihat detail
        </Link>
      </div>
    </article>
  );
}
