import type { KategoriWarung } from "../types/warung";

type FilterOption = {
  label: string;
  value: "semua" | KategoriWarung;
};

type FilterBarProps = {
  selected: KategoriWarung[];
  onChange: (selected: KategoriWarung[]) => void;
};

const filters: FilterOption[] = [
  { label: "Semua", value: "semua" },
  { label: "Masakan Rumahan", value: "Masakan Rumahan" },
  { label: "Ayam Geprek", value: "Ayam Geprek" },
  { label: "Mie dan Bakso", value: "Mie dan Bakso" },
  { label: "Kopi & Nongkrong", value: "Kopi & Nongkrong" },
  { label: "Camilan", value: "Camilan" },
];

export default function FilterBar({ selected, onChange }: FilterBarProps) {
  const toggle = (value: FilterOption["value"]) => {
    if (value === "semua") { onChange([]); return; }
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <nav className="categories" aria-label="Kategori Kuliner">
      {filters.map((f) => {
        const isActive = f.value === "semua" ? selected.length === 0 : selected.includes(f.value);
        return (
          <button
            key={f.value}
            type="button"
            onClick={() => toggle(f.value)}
            className={isActive ? "active" : ""}
            aria-pressed={isActive}
          >
            {f.label}
          </button>
        );
      })}
    </nav>
  );
}
