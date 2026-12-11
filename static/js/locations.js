// Shared campus zones used by report forms, filters, alarms, and route search.
const LOCS = [
  "Kantin",
  "Masjid Pria Lt.5",
  "Masjid Wanita Lt.6",
  ...Array.from({ length: 8 }, (_, index) => `Gedung Utama Lt.${index + 1}`),
  "Perpustakaan",
  "Parkiran",
  "KM/Toilet",
];
