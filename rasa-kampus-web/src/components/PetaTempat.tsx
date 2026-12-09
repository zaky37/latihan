import { useEffect, useMemo } from "react";
import { divIcon, latLngBounds } from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { KAMPUS_TEKNIK_GOWA } from "../data/lokasiKampus";
import type { ItemHasil } from "../types/eksplorasi";
import { WARNA_KATEGORI } from "../utils/kategori";
import KartuTempatTerpilih from "./KartuTempatTerpilih";

type Titik = [number, number];

interface PetaTempatProps {
  daftar: ItemHasil[];
  terpilih: ItemHasil | null;
  sekarang: number;
  /** Ganti nilainya saat peta berpindah antara tersembunyi dan terlihat (tampilan Daftar/Peta di layar kecil) */
  kunciUkuran: string;
  onPilih: (id: number | null) => void;
}

const PUSAT_PETA: Titik = [KAMPUS_TEKNIK_GOWA.lat, KAMPUS_TEKNIK_GOWA.lng];

function buatIkonTempat(nomor: number, warna: string, terpilih: boolean) {
  const ukuran = terpilih ? 40 : 32;
  const garis = terpilih ? "#0f172a" : "#ffffff";
  return divIcon({
    className: "",
    html: `<div style="width:${ukuran}px;height:${ukuran}px;border-radius:50%;background:${warna};color:#fff;border:3px solid ${garis};box-shadow:0 2px 6px rgba(15,23,42,.35);display:flex;align-items:center;justify-content:center;font:600 13px Poppins,sans-serif">${nomor}</div>`,
    iconSize: [ukuran, ukuran],
    iconAnchor: [ukuran / 2, ukuran / 2],
  });
}

const ikonKampus = divIcon({
  className: "",
  html: `<div style="background:#0f172a;color:#fff;border-radius:999px;padding:4px 10px;white-space:nowrap;font:600 11px Poppins,sans-serif;box-shadow:0 2px 6px rgba(15,23,42,.35)">Kampus Teknik</div>`,
  iconSize: [96, 24],
  iconAnchor: [48, 34],
});

function PengaturPeta({
  titik,
  posisiTerpilih,
  kunciUkuran,
  onKlikPeta,
}: {
  titik: Titik[];
  posisiTerpilih: Titik | null;
  kunciUkuran: string;
  onKlikPeta: () => void;
}) {
  const peta = useMap();
  useMapEvents({ click: onKlikPeta });

  // Muat ulang ukuran peta dan sesuaikan tampilan setiap hasil berubah atau peta kembali terlihat.
  // Peta yang sedang tersembunyi berukuran 0, jadi dilewati sampai terlihat lagi.
  useEffect(() => {
    peta.invalidateSize();
    const ukuran = peta.getSize();
    if (ukuran.x === 0 || ukuran.y === 0) return;
    peta.fitBounds(latLngBounds(titik), { padding: [56, 56], maxZoom: 17 });
  }, [peta, titik, kunciUkuran]);

  // Geser peta bila tempat yang dipilih berada di luar layar.
  useEffect(() => {
    if (!posisiTerpilih) return;
    if (!peta.getBounds().contains(posisiTerpilih)) peta.panTo(posisiTerpilih);
  }, [peta, posisiTerpilih]);

  return null;
}

export default function PetaTempat({ daftar, terpilih, sekarang, kunciUkuran, onPilih }: PetaTempatProps) {
  const penanda = useMemo(
    () =>
      daftar.flatMap((item) =>
        item.warung.koordinat
          ? [{ item, posisi: [item.warung.koordinat.lat, item.warung.koordinat.lng] as Titik }]
          : [],
      ),
    [daftar],
  );

  const titik = useMemo<Titik[]>(() => [PUSAT_PETA, ...penanda.map((p) => p.posisi)], [penanda]);

  const posisiTerpilih = useMemo<Titik | null>(() => {
    const koordinat = terpilih?.warung.koordinat;
    return koordinat ? [koordinat.lat, koordinat.lng] : null;
  }, [terpilih]);

  return (
    // isolate: menjaga z-index internal Leaflet agar tidak menimpa navbar
    <div role="region" aria-label="Peta lokasi tempat makan" className="relative isolate h-full w-full">
      <MapContainer center={PUSAT_PETA} zoom={16} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker
          position={PUSAT_PETA}
          icon={ikonKampus}
          interactive={false}
          keyboard={false}
          zIndexOffset={-1000}
        />
        {penanda.map(({ item, posisi }) => (
          <Marker
            key={item.warung.id}
            position={posisi}
            title={item.warung.nama}
            icon={buatIkonTempat(
              item.nomor,
              WARNA_KATEGORI[item.warung.kategori],
              item.warung.id === terpilih?.warung.id,
            )}
            zIndexOffset={item.warung.id === terpilih?.warung.id ? 1000 : 0}
            eventHandlers={{ click: () => onPilih(item.warung.id) }}
          />
        ))}
        <PengaturPeta
          titik={titik}
          posisiTerpilih={posisiTerpilih}
          kunciUkuran={kunciUkuran}
          onKlikPeta={() => onPilih(null)}
        />
      </MapContainer>
      {terpilih && (
        <KartuTempatTerpilih item={terpilih} sekarang={sekarang} onTutup={() => onPilih(null)} />
      )}
    </div>
  );
}