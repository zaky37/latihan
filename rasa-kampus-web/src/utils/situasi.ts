import type { IdSituasi } from "../types/eksplorasi";
import type { Warung } from "../types/warung";
import { bacaJadwal, jarakMeter, punyaStopkontak, punyaWifi } from "./warungInfo";

export const BATAS_TANGGAL_TUA = 15000;
const BATAS_LARUT_MALAM = 22 * 60;
const BATAS_DEKAT_KAMPUS = 200;

export interface Situasi {
  id: IdSituasi;
  label: string;
  keterangan: string;
  cocok: (warung: Warung) => boolean;
}

export const DAFTAR_SITUASI: Situasi[] = [
  {
    id: "nugas",
    label: "Nugas",
    keterangan: "Ada WiFi atau stopkontak",
    cocok: (w) => punyaWifi(w.fasilitas) || punyaStopkontak(w.fasilitas),
  },
  {
    id: "tanggal-tua",
    label: "Tanggal tua",
    keterangan: "Di bawah Rp 15.000",
    cocok: (w) => w.harga < BATAS_TANGGAL_TUA,
  },
  {
    id: "larut-malam",
    label: "Larut malam",
    keterangan: "Tutup pukul 22:00 atau lebih",
    cocok: (w) => {
      const jadwal = bacaJadwal(w.jamBuka);
      return jadwal !== null && jadwal.tutup >= BATAS_LARUT_MALAM;
    },
  },
  {
    id: "dekat-kampus",
    label: "Dekat kampus",
    keterangan: "Paling jauh 200 m",
    cocok: (w) => {
      const meter = jarakMeter(w.jarak);
      return meter !== null && meter <= BATAS_DEKAT_KAMPUS;
    },
  },
];

export const adalahIdSituasi = (nilai: string): nilai is IdSituasi =>
  DAFTAR_SITUASI.some((s) => s.id === nilai);
