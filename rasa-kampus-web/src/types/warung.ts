export type KategoriWarung =
  | "Masakan Rumahan"
  | "Ayam Geprek"
  | "Mie dan Bakso"
  | "Kopi & Nongkrong"
  | "Camilan";

export interface Koordinat {
  lat: number;
  lng: number;
}

export interface Ulasan {
  id: string;
  namaPengguna: string;
  rating: number;
  komentar: string;
  foto?: string;
  waktu: string;
}

export interface Warung {
  id: number;
  nama: string;
  kategori: KategoriWarung;
  harga: number;
  rating: number;
  gambar: string;
  caption?: string;
  alamat?: string;
  jarak?: string;
  koordinat?: Koordinat;
  jamBuka?: string;
  fasilitas?: string[];
  deskripsi?: string;
  ulasanAwal?: Ulasan[];
}

export interface MenuMakanan {
  id: number;
  nama: string;
  warungId: number;
  warungNama: string;
  kategori: KategoriWarung;
  harga: number;
  rating: number;
  gambar: string;
  caption: string;
  alamat: string;
  populer?: boolean;
  deskripsi?: string;
  ulasanAwal?: Ulasan[];
}
