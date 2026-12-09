import type { KategoriWarung } from "../types/warung";

export const DAFTAR_KATEGORI: KategoriWarung[] = [
  "Masakan Rumahan",
  "Ayam Geprek",
  "Mie dan Bakso",
  "Kopi & Nongkrong",
  "Camilan",
];

// Warna penanda di peta dan titik legenda di filter (cukup gelap agar teks putih tetap terbaca).
export const WARNA_KATEGORI: Record<KategoriWarung, string> = {
  "Masakan Rumahan": "#15803d",
  "Ayam Geprek": "#dc2626",
  "Mie dan Bakso": "#7c3aed",
  "Kopi & Nongkrong": "#0f766e",
  Camilan: "#b45309",
};
