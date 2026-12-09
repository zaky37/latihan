import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import type { ItemHasil } from "../types/eksplorasi";
import { formatRupiah } from "../utils/format";
import { WARNA_KATEGORI } from "../utils/kategori";
import { statusBuka } from "../utils/warungInfo";

interface ItemTempatProps {
  item: ItemHasil;
  aktif: boolean;
  sekarang: number;
  onPilih: (id: number) => void;
}

export default function ItemTempat({ item, aktif, sekarang, onPilih }: ItemTempatProps) {
  const { warung, nomor } = item;
  const ref = useRef<HTMLLIElement>(null);
  const status = statusBuka(warung.jamBuka, sekarang);

  useEffect(() => {
    if (aktif) ref.current?.scrollIntoView({ block: "nearest" });
  }, [aktif]);

  return (
    <li
      ref={ref}
      className={`rounded-xl border bg-white transition-colors ${
        aktif ? "border-blue-700 ring-2 ring-blue-700/30" : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <button
        type="button"
        aria-pressed={aktif}
        onClick={() => onPilih(warung.id)}
        className="flex w-full gap-3 rounded-xl p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
          style={{ background: WARNA_KATEGORI[warung.kategori] }}
        >
          {nomor}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-slate-900">{warung.nama}</span>
          <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-600">
            <span>{warung.kategori}</span>
            <span>★ {warung.rating.toFixed(1)}</span>
          </span>
          {status && (
            <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span
                className={`rounded-full px-2 py-0.5 font-semibold ${
                  status.terbuka ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                {status.terbuka ? "Buka" : "Tutup"}
              </span>
              <span>{status.terbuka ? `sampai ${status.jamTutup}` : `buka ${status.jamBuka}`}</span>
            </span>
          )}
          {warung.jarak && <span className="mt-1 block text-xs text-slate-600">{warung.jarak}</span>}
        </span>
      </button>
      <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2">
        <span className="text-sm font-semibold text-blue-800">{formatRupiah(warung.harga)}</span>
        <Link
          to={`/warung/${warung.id}`}
          className="rounded text-xs font-semibold text-blue-700 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Lihat detail
        </Link>
      </div>
    </li>
  );
}
