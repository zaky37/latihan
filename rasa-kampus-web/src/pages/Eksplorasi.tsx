import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FilterTempat from "../components/FilterTempat";
import ItemTempat from "../components/ItemTempat";
import PetaTempat from "../components/PetaTempat";
import dummyWarung from "../data/dummyWarung";
import type { IdSituasi, ItemHasil, UrutTempat } from "../types/eksplorasi";
import type { KategoriWarung, Warung } from "../types/warung";
import { DAFTAR_KATEGORI } from "../utils/kategori";
import { DAFTAR_SITUASI, adalahIdSituasi } from "../utils/situasi";
import { jarakMeter, menitSekarangWITA, statusBuka } from "../utils/warungInfo";

type Tampilan = "daftar" | "peta";

const URUTAN_VALID: UrutTempat[] = ["terdekat", "rating", "termurah"];
const JARAK_TIDAK_DIKETAHUI = Number.MAX_SAFE_INTEGER;

const bacaDaftar = (nilai: string | null): string[] => (nilai ? nilai.split(",").filter(Boolean) : []);

function urutkan(daftar: Warung[], urut: UrutTempat): Warung[] {
  const salinan = [...daftar];
  if (urut === "rating") return salinan.sort((a, b) => b.rating - a.rating);
  if (urut === "termurah") return salinan.sort((a, b) => a.harga - b.harga);
  return salinan.sort(
    (a, b) =>
      (jarakMeter(a.jarak) ?? JARAK_TIDAK_DIKETAHUI) - (jarakMeter(b.jarak) ?? JARAK_TIDAK_DIKETAHUI),
  );
}

export default function Eksplorasi() {
  const [params, setParams] = useSearchParams();
  const [tampilan, setTampilan] = useState<Tampilan>("daftar");
  const [terpilihId, setTerpilihId] = useState<number | null>(null);
  const [sekarang, setSekarang] = useState(menitSekarangWITA);

  // Perbarui status Buka/Tutup tiap menit
  useEffect(() => {
    const timer = setInterval(() => setSekarang(menitSekarangWITA()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // Filter disimpan di URL supaya bisa dibagikan, mis. /eksplorasi?situasi=nugas&buka=1
  const situasiAktif = useMemo<IdSituasi[]>(
    () => bacaDaftar(params.get("situasi")).filter(adalahIdSituasi),
    [params],
  );
  const kategoriAktif = useMemo<KategoriWarung[]>(
    () => DAFTAR_KATEGORI.filter((k) => bacaDaftar(params.get("kategori")).includes(k)),
    [params],
  );
  const hanyaBuka = params.get("buka") === "1";
  const urut = URUTAN_VALID.find((u) => u === params.get("urut")) ?? "terdekat";
  const adaFilter = situasiAktif.length > 0 || kategoriAktif.length > 0 || hanyaBuka;

  const ubahParam = (perubahan: Record<string, string | null>) => {
    const baru = new URLSearchParams(params);
    for (const [kunci, nilai] of Object.entries(perubahan)) {
      if (nilai) baru.set(kunci, nilai);
      else baru.delete(kunci);
    }
    setParams(baru, { replace: true });
  };

  const toggleDalamDaftar = <T extends string>(aktif: T[], nilai: T): string | null => {
    const baru = aktif.includes(nilai) ? aktif.filter((a) => a !== nilai) : [...aktif, nilai];
    return baru.length > 0 ? baru.join(",") : null;
  };

  const hasil = useMemo<ItemHasil[]>(() => {
    const aturan = DAFTAR_SITUASI.filter((s) => situasiAktif.includes(s.id));
    const lolos = dummyWarung.filter((w) => {
      if (!aturan.every((s) => s.cocok(w))) return false;
      if (kategoriAktif.length > 0 && !kategoriAktif.includes(w.kategori)) return false;
      if (hanyaBuka && statusBuka(w.jamBuka, sekarang)?.terbuka !== true) return false;
      return true;
    });
    return urutkan(lolos, urut).map((warung, i) => ({ warung, nomor: i + 1 }));
  }, [situasiAktif, kategoriAktif, hanyaBuka, urut, sekarang]);

  // Tempat terpilih yang tersaring keluar otomatis dianggap tidak terpilih
  const terpilih = hasil.find((item) => item.warung.id === terpilihId) ?? null;

  const reset = () => {
    setTerpilihId(null);
    setParams({}, { replace: true });
  };

  const tampilkanPeta = tampilan === "peta";

  return (
    <section aria-labelledby="judul-eksplorasi" className="flex flex-col lg:h-[calc(100vh-6rem)] lg:flex-row">
      {/* Pilihan tampilan, hanya di layar kecil */}
      <div className="sticky top-24 z-40 flex gap-2 border-b border-slate-200 bg-white p-3 lg:hidden">
        {(["daftar", "peta"] as const).map((pilihan) => (
          <button
            key={pilihan}
            type="button"
            aria-pressed={tampilan === pilihan}
            onClick={() => setTampilan(pilihan)}
            className={`min-h-11 flex-1 rounded-full border text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              tampilan === pilihan
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-slate-300 bg-white text-slate-800"
            }`}
          >
            {pilihan === "daftar" ? "Daftar" : "Peta"}
          </button>
        ))}
      </div>

      {/* Panel filter dan daftar */}
      <div
        className={`${tampilkanPeta ? "hidden" : "flex"} flex-col bg-white lg:flex lg:w-[26rem] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-slate-200`}
      >
        <div className="p-4 sm:p-5">
          <h1 id="judul-eksplorasi" className="text-2xl font-semibold text-slate-900">
            Eksplorasi Tempat
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Cari tempat makan di sekitar Kampus Teknik Unhas Gowa sesuai situasimu.
          </p>
          <FilterTempat
            situasiAktif={situasiAktif}
            kategoriAktif={kategoriAktif}
            hanyaBuka={hanyaBuka}
            urut={urut}
            adaFilter={adaFilter}
            onToggleSituasi={(id) => ubahParam({ situasi: toggleDalamDaftar(situasiAktif, id) })}
            onToggleKategori={(k) => ubahParam({ kategori: toggleDalamDaftar(kategoriAktif, k) })}
            onToggleBuka={() => ubahParam({ buka: hanyaBuka ? null : "1" })}
            onUrutChange={(u) => ubahParam({ urut: u === "terdekat" ? null : u })}
            onReset={reset}
          />
        </div>

        <div className="border-t border-slate-200 bg-slate-50 p-4 sm:p-5 lg:flex-1">
          <p aria-live="polite" className="text-sm font-semibold text-slate-900">
            {hasil.length} tempat ditemukan
          </p>
          {hasil.length > 0 ? (
            <ol className="mt-3 flex flex-col gap-3">
              {hasil.map((item) => (
                <ItemTempat
                  key={item.warung.id}
                  item={item}
                  aktif={item.warung.id === terpilih?.warung.id}
                  sekarang={sekarang}
                  onPilih={setTerpilihId}
                />
              ))}
            </ol>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-700">
              <p>Belum ada tempat yang cocok dengan kombinasi filter ini.</p>
              <button
                type="button"
                onClick={reset}
                className="mt-2 rounded font-semibold text-blue-700 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                Reset filter
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Peta */}
      <div className={`${tampilkanPeta ? "block" : "hidden"} relative h-[calc(100vh-10rem)] min-h-[24rem] lg:block lg:h-auto lg:flex-1`}>
        <PetaTempat
          daftar={hasil}
          terpilih={terpilih}
          sekarang={sekarang}
          kunciUkuran={tampilan}
          onPilih={setTerpilihId}
        />
        <button
          type="button"
          onClick={() => setTampilan("daftar")}
          className="absolute left-3 top-3 z-[1000] min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-blue-800 shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700 lg:hidden"
        >
          {hasil.length} tempat, ubah filter
        </button>
      </div>
    </section>
  );
}
