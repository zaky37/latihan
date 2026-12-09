import type { IdSituasi, UrutTempat } from "../types/eksplorasi";
import type { KategoriWarung } from "../types/warung";
import { DAFTAR_KATEGORI, WARNA_KATEGORI } from "../utils/kategori";
import { DAFTAR_SITUASI } from "../utils/situasi";

const OPSI_URUT: { nilai: UrutTempat; label: string }[] = [
  { nilai: "terdekat", label: "Terdekat" },
  { nilai: "rating", label: "Rating tertinggi" },
  { nilai: "termurah", label: "Termurah" },
];

const fokus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

interface FilterTempatProps {
  situasiAktif: IdSituasi[];
  kategoriAktif: KategoriWarung[];
  hanyaBuka: boolean;
  urut: UrutTempat;
  adaFilter: boolean;
  onToggleSituasi: (id: IdSituasi) => void;
  onToggleKategori: (kategori: KategoriWarung) => void;
  onToggleBuka: () => void;
  onUrutChange: (urut: UrutTempat) => void;
  onReset: () => void;
}

export default function FilterTempat({
  situasiAktif,
  kategoriAktif,
  hanyaBuka,
  urut,
  adaFilter,
  onToggleSituasi,
  onToggleKategori,
  onToggleBuka,
  onUrutChange,
  onReset,
}: FilterTempatProps) {
  return (
    <div className="mt-4 flex flex-col gap-5">
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">Lagi butuh apa?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {DAFTAR_SITUASI.map((situasi) => {
            const aktif = situasiAktif.includes(situasi.id);
            return (
              <button
                key={situasi.id}
                type="button"
                aria-pressed={aktif}
                onClick={() => onToggleSituasi(situasi.id)}
                className={`rounded-xl border px-3 py-2 text-left transition-colors ${fokus} ${
                  aktif
                    ? "border-blue-700 bg-blue-700 text-white"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-blue-50"
                }`}
              >
                <span className="block text-sm font-semibold">{situasi.label}</span>
                <span className={`block text-xs ${aktif ? "text-blue-100" : "text-slate-600"}`}>
                  {situasi.keterangan}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">Jenis makanan</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {DAFTAR_KATEGORI.map((kategori) => {
            const aktif = kategoriAktif.includes(kategori);
            return (
              <button
                key={kategori}
                type="button"
                aria-pressed={aktif}
                onClick={() => onToggleKategori(kategori)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors ${fokus} ${
                  aktif
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: WARNA_KATEGORI[kategori] }}
                />
                {kategori}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm text-slate-800">
          <input
            type="checkbox"
            checked={hanyaBuka}
            onChange={onToggleBuka}
            className="h-4 w-4 accent-blue-700"
          />
          Buka sekarang
        </label>
        <div className="flex items-center gap-2 text-sm">
          <label htmlFor="urut-tempat" className="text-slate-700">
            Urutkan
          </label>
          <select
            id="urut-tempat"
            value={urut}
            onChange={(e) => {
              const pilihan = OPSI_URUT.find((o) => o.nilai === e.target.value);
              if (pilihan) onUrutChange(pilihan.nilai);
            }}
            className={`min-h-10 rounded-lg border border-slate-300 bg-white px-2 text-slate-900 ${fokus}`}
          >
            {OPSI_URUT.map((opsi) => (
              <option key={opsi.nilai} value={opsi.nilai}>
                {opsi.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {adaFilter && (
        <button
          type="button"
          onClick={onReset}
          className={`self-start rounded text-sm font-semibold text-blue-700 underline underline-offset-2 ${fokus}`}
        >
          Reset filter
        </button>
      )}
    </div>
  );
}
