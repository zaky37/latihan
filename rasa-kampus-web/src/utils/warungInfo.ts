// Pembaca data warung yang masih berupa teks bebas (jam buka, jarak, fasilitas).
// Kalau nanti data sudah terstruktur dari backend, cukup ganti isi file ini.

const MENIT_SEHARI = 24 * 60;
const POLA_JAM = /(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/;

export interface Jadwal {
  /** Menit sejak 00:00 */
  buka: number;
  /** Menit sejak 00:00; lebih dari 1440 jika tutup lewat tengah malam */
  tutup: number;
}

export interface StatusBuka {
  terbuka: boolean;
  jamBuka: string;
  jamTutup: string;
}

/** "07:30 - 21:00 WITA" -> { buka: 450, tutup: 1260 } */
export function bacaJadwal(jamBuka?: string): Jadwal | null {
  if (!jamBuka) return null;
  const cocok = POLA_JAM.exec(jamBuka);
  if (!cocok) return null;
  const buka = Number(cocok[1]) * 60 + Number(cocok[2]);
  let tutup = Number(cocok[3]) * 60 + Number(cocok[4]);
  if (tutup <= buka) tutup += MENIT_SEHARI;
  return { buka, tutup };
}

function formatJam(menit: number): string {
  if (menit === MENIT_SEHARI) return "24:00";
  const jam = Math.floor(menit / 60) % 24;
  const sisa = menit % 60;
  return `${String(jam).padStart(2, "0")}:${String(sisa).padStart(2, "0")}`;
}

/** Menit sejak 00:00 menurut waktu Makassar (WITA), tidak tergantung zona waktu perangkat. */
export function menitSekarangWITA(): number {
  const bagian = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const jam = Number(bagian.find((b) => b.type === "hour")?.value ?? 0);
  const menit = Number(bagian.find((b) => b.type === "minute")?.value ?? 0);
  return jam * 60 + menit;
}

export function statusBuka(jamBuka: string | undefined, sekarang: number): StatusBuka | null {
  const jadwal = bacaJadwal(jamBuka);
  if (!jadwal) return null;
  const terbuka =
    (sekarang >= jadwal.buka && sekarang < jadwal.tutup) ||
    (sekarang + MENIT_SEHARI >= jadwal.buka && sekarang + MENIT_SEHARI < jadwal.tutup);
  return { terbuka, jamBuka: formatJam(jadwal.buka), jamTutup: formatJam(jadwal.tutup) };
}

/** "250m dari Pintu 1" -> 250, "Di dalam kampus" -> 0, tidak terbaca -> null */
export function jarakMeter(jarak?: string): number | null {
  if (!jarak) return null;
  if (/dalam kampus/i.test(jarak)) return 0;
  const km = /(\d+(?:[.,]\d+)?)\s*km/i.exec(jarak);
  if (km) return Math.round(Number(km[1].replace(",", ".")) * 1000);
  const meter = /(\d+)\s*m\b/i.exec(jarak);
  return meter ? Number(meter[1]) : null;
}

export const punyaWifi = (fasilitas?: string[]): boolean =>
  (fasilitas ?? []).some((f) => /wifi/i.test(f));

export const punyaStopkontak = (fasilitas?: string[]): boolean =>
  (fasilitas ?? []).some((f) => /colokan|stopkontak/i.test(f));
