import type { DhikrPreset } from "@/types/istiqamah";

export const DHIKR_PRESETS: DhikrPreset[] = [
  {
    id: "subhanallah",
    transliteration: "SubhanAllah",
    arabic: "سُبْحَانَ اللَّهِ",
    meaning: "Glory be to Allah",
    defaultTarget: 33,
  },
  {
    id: "alhamdulillah",
    transliteration: "Alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ",
    meaning: "All praise is for Allah",
    defaultTarget: 33,
  },
  {
    id: "allahu-akbar",
    transliteration: "Allahu Akbar",
    arabic: "اللَّهُ أَكْبَرُ",
    meaning: "Allah is the Greatest",
    defaultTarget: 33,
  },
  {
    id: "astaghfirullah",
    transliteration: "Astaghfirullah",
    arabic: "أَسْتَغْفِرُ اللَّهَ",
    meaning: "I seek forgiveness from Allah",
    defaultTarget: 100,
  },
  {
    id: "la-ilaha-illallah",
    transliteration: "La ilaha illallah",
    arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ",
    meaning: "There is no deity worthy of worship except Allah",
    defaultTarget: 100,
  },
];
