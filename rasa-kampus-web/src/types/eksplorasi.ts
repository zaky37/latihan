import type { Warung } from "./warung";

export type IdSituasi = "nugas" | "tanggal-tua" | "larut-malam" | "dekat-kampus";

export type UrutTempat = "terdekat" | "rating" | "termurah";

/** Satu tempat pada hasil eksplorasi, lengkap dengan nomor urut yang sama dengan penanda di peta. */
export interface ItemHasil {
  warung: Warung;
  nomor: number;
}
