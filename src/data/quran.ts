export interface SurahMeta {
  number: number;
  name: string;
  arabicName: string;
  englishName: string;
  ayahsCount: number;
  revelationType: "Meccan" | "Medinan";
}

export interface WordItem {
  arabic: string;
  translation: string;
}

export interface AyahItem {
  numberInSurah: number;
  arabic: string;
  translation: string;
  words?: WordItem[];
}

export const SURAHS: SurahMeta[] = [
  { number: 1, name: "Al-Fatihah", arabicName: "الفاتحة", englishName: "The Opening", ayahsCount: 7, revelationType: "Meccan" },
  { number: 2, name: "Al-Baqarah", arabicName: "البقرة", englishName: "The Cow", ayahsCount: 286, revelationType: "Medinan" },
  { number: 3, name: "Ali 'Imran", arabicName: "آل عمران", englishName: "Family of Imran", ayahsCount: 200, revelationType: "Medinan" },
  { number: 4, name: "An-Nisa", arabicName: "النساء", englishName: "The Women", ayahsCount: 176, revelationType: "Medinan" },
  { number: 5, name: "Al-Ma'idah", arabicName: "المائدة", englishName: "The Table Spread", ayahsCount: 120, revelationType: "Medinan" },
  { number: 6, name: "Al-An'am", arabicName: "الأنعام", englishName: "The Cattle", ayahsCount: 165, revelationType: "Meccan" },
  { number: 7, name: "Al-A'raf", arabicName: "الأعراف", englishName: "The Heights", ayahsCount: 206, revelationType: "Meccan" },
  { number: 8, name: "Al-Anfal", arabicName: "الأنفال", englishName: "The Spoils of War", ayahsCount: 75, revelationType: "Medinan" },
  { number: 9, name: "At-Tawbah", arabicName: "التوبة", englishName: "The Repentance", ayahsCount: 129, revelationType: "Medinan" },
  { number: 10, name: "Yunus", arabicName: "يونس", englishName: "Jonah", ayahsCount: 109, revelationType: "Meccan" },
  { number: 11, name: "Hud", arabicName: "هود", englishName: "Hud", ayahsCount: 123, revelationType: "Meccan" },
  { number: 12, name: "Yusuf", arabicName: "يوسف", englishName: "Joseph", ayahsCount: 111, revelationType: "Meccan" },
  { number: 13, name: "Ar-Ra'd", arabicName: "الرعد", englishName: "The Thunder", ayahsCount: 43, revelationType: "Medinan" },
  { number: 14, name: "Ibrahim", arabicName: "ابراهيم", englishName: "Abraham", ayahsCount: 52, revelationType: "Meccan" },
  { number: 15, name: "Al-Hijr", arabicName: "الحجر", englishName: "The Rocky Tract", ayahsCount: 99, revelationType: "Meccan" },
  { number: 16, name: "An-Nahl", arabicName: "النحل", englishName: "The Bee", ayahsCount: 128, revelationType: "Meccan" },
  { number: 17, name: "Al-Isra", arabicName: "الإسراء", englishName: "The Night Journey", ayahsCount: 111, revelationType: "Meccan" },
  { number: 18, name: "Al-Kahf", arabicName: "الكهف", englishName: "The Cave", ayahsCount: 110, revelationType: "Meccan" },
  { number: 19, name: "Maryam", arabicName: "مريم", englishName: "Mary", ayahsCount: 98, revelationType: "Meccan" },
  { number: 20, name: "Taha", arabicName: "طه", englishName: "Ta-Ha", ayahsCount: 135, revelationType: "Meccan" },
  { number: 21, name: "Al-Anbya", arabicName: "الأنبياء", englishName: "The Prophets", ayahsCount: 112, revelationType: "Meccan" },
  { number: 22, name: "Al-Hajj", arabicName: "الحج", englishName: "The Pilgrimage", ayahsCount: 78, revelationType: "Medinan" },
  { number: 23, name: "Al-Mu'minun", arabicName: "المؤمنون", englishName: "The Believers", ayahsCount: 118, revelationType: "Meccan" },
  { number: 24, name: "An-Nur", arabicName: "النور", englishName: "The Light", ayahsCount: 64, revelationType: "Medinan" },
  { number: 25, name: "Al-Furqan", arabicName: "الفرقان", englishName: "The Criterion", ayahsCount: 77, revelationType: "Meccan" },
  { number: 26, name: "Ash-Shu'ara", arabicName: "الشعراء", englishName: "The Poets", ayahsCount: 227, revelationType: "Meccan" },
  { number: 27, name: "An-Naml", arabicName: "النمل", englishName: "The Ant", ayahsCount: 93, revelationType: "Meccan" },
  { number: 28, name: "Al-Qasas", arabicName: "القصص", englishName: "The Stories", ayahsCount: 88, revelationType: "Meccan" },
  { number: 29, name: "Al-'Ankabut", arabicName: "العنكبوت", englishName: "The Spider", ayahsCount: 69, revelationType: "Meccan" },
  { number: 30, name: "Ar-Rum", arabicName: "الروم", englishName: "The Romans", ayahsCount: 60, revelationType: "Meccan" },
  { number: 31, name: "Luqman", arabicName: "لقمان", englishName: "Luqman", ayahsCount: 34, revelationType: "Meccan" },
  { number: 32, name: "As-Sajdah", arabicName: "السجدة", englishName: "The Prostration", ayahsCount: 30, revelationType: "Meccan" },
  { number: 33, name: "Al-Ahzab", arabicName: "الأحزاب", englishName: "The Combined Forces", ayahsCount: 73, revelationType: "Medinan" },
  { number: 34, name: "Saba", arabicName: "سبإ", englishName: "Sheba", ayahsCount: 54, revelationType: "Meccan" },
  { number: 35, name: "Fatir", arabicName: "فاطر", englishName: "Originator", ayahsCount: 45, revelationType: "Meccan" },
  { number: 36, name: "Ya-Sin", arabicName: "يس", englishName: "Ya-Sin", ayahsCount: 83, revelationType: "Meccan" },
  { number: 37, name: "As-Saffat", arabicName: "الصافات", englishName: "Those Who Set the Ranks", ayahsCount: 182, revelationType: "Meccan" },
  { number: 38, name: "Sad", arabicName: "ص", englishName: "The Letter Sad", ayahsCount: 88, revelationType: "Meccan" },
  { number: 39, name: "Az-Zumar", arabicName: "الزمر", englishName: "The Troops", ayahsCount: 75, revelationType: "Meccan" },
  { number: 40, name: "Ghafir", arabicName: "غافر", englishName: "The Forgiver", ayahsCount: 85, revelationType: "Meccan" },
  { number: 41, name: "Fussilat", arabicName: "فصلت", englishName: "Explained in Detail", ayahsCount: 54, revelationType: "Meccan" },
  { number: 42, name: "Ash-Shuraa", arabicName: "الشورى", englishName: "The Consultation", ayahsCount: 53, revelationType: "Meccan" },
  { number: 43, name: "Az-Zukhruf", arabicName: "الزخرف", englishName: "The Ornaments of Gold", ayahsCount: 89, revelationType: "Meccan" },
  { number: 44, name: "Ad-Dukhan", arabicName: "الدخان", englishName: "The Smoke", ayahsCount: 59, revelationType: "Meccan" },
  { number: 45, name: "Al-Jathiyah", arabicName: "الجاثية", englishName: "The Crouching", ayahsCount: 37, revelationType: "Meccan" },
  { number: 46, name: "Al-Ahqaf", arabicName: "الأحقاف", englishName: "The Wind-Curved Sandhills", ayahsCount: 35, revelationType: "Meccan" },
  { number: 47, name: "Muhammad", arabicName: "محمد", englishName: "Muhammad", ayahsCount: 38, revelationType: "Medinan" },
  { number: 48, name: "Al-Fath", arabicName: "الفتح", englishName: "The Victory", ayahsCount: 29, revelationType: "Medinan" },
  { number: 49, name: "Al-Hujurat", arabicName: "الحجرات", englishName: "The Rooms", ayahsCount: 18, revelationType: "Medinan" },
  { number: 50, name: "Qaf", arabicName: "ق", englishName: "The Letter Qaf", ayahsCount: 45, revelationType: "Meccan" },
  { number: 51, name: "Adh-Dhariyat", arabicName: "الذاريات", englishName: "The Winnowing Winds", ayahsCount: 60, revelationType: "Meccan" },
  { number: 52, name: "At-Tur", arabicName: "الطور", englishName: "The Mount", ayahsCount: 49, revelationType: "Meccan" },
  { number: 53, name: "An-Najm", arabicName: "النجم", englishName: "The Star", ayahsCount: 62, revelationType: "Meccan" },
  { number: 54, name: "Al-Qamar", arabicName: "القمر", englishName: "The Moon", ayahsCount: 55, revelationType: "Meccan" },
  { number: 55, name: "Ar-Rahman", arabicName: "الرحمن", englishName: "The Beneficent", ayahsCount: 78, revelationType: "Medinan" },
  { number: 56, name: "Al-Waqi'ah", arabicName: "الواقعة", englishName: "The Inevitable", ayahsCount: 96, revelationType: "Meccan" },
  { number: 57, name: "Al-Hadid", arabicName: "الحديد", englishName: "The Iron", ayahsCount: 29, revelationType: "Medinan" },
  { number: 58, name: "Al-Mujadila", arabicName: "المجادلة", englishName: "The Pleading Woman", ayahsCount: 22, revelationType: "Medinan" },
  { number: 59, name: "Al-Hashr", arabicName: "الحشر", englishName: "The Exile", ayahsCount: 24, revelationType: "Medinan" },
  { number: 60, name: "Al-Mumtahanah", arabicName: "الممتحنة", englishName: "She That Is to Be Examined", ayahsCount: 13, revelationType: "Medinan" },
  { number: 61, name: "As-Saf", arabicName: "الصف", englishName: "The Ranks", ayahsCount: 14, revelationType: "Medinan" },
  { number: 62, name: "Al-Jumu'ah", arabicName: "الجمعة", englishName: "The Congregation, Friday", ayahsCount: 11, revelationType: "Medinan" },
  { number: 63, name: "Al-Munafiqun", arabicName: "المنافقون", englishName: "The Hypocrites", ayahsCount: 11, revelationType: "Medinan" },
  { number: 64, name: "At-Taghabun", arabicName: "التغابن", englishName: "The Mutual Disillusion", ayahsCount: 18, revelationType: "Medinan" },
  { number: 65, name: "At-Talaq", arabicName: "الطلاق", englishName: "The Divorce", ayahsCount: 12, revelationType: "Medinan" },
  { number: 66, name: "At-Tahrim", arabicName: "التحريم", englishName: "The Prohibition", ayahsCount: 12, revelationType: "Medinan" },
  { number: 67, name: "Al-Mulk", arabicName: "الملك", englishName: "The Sovereignty", ayahsCount: 30, revelationType: "Meccan" },
  { number: 68, name: "Al-Qalam", arabicName: "القلم", englishName: "The Pen", ayahsCount: 52, revelationType: "Meccan" },
  { number: 69, name: "Al-Haqqah", arabicName: "الحاقة", englishName: "The Reality", ayahsCount: 52, revelationType: "Meccan" },
  { number: 70, name: "Al-Ma'arij", arabicName: "المعارج", englishName: "The Ascending Stairways", ayahsCount: 44, revelationType: "Meccan" },
  { number: 71, name: "Nuh", arabicName: "نوح", englishName: "Noah", ayahsCount: 28, revelationType: "Meccan" },
  { number: 72, name: "Al-Jinn", arabicName: "الجن", englishName: "The Jinn", ayahsCount: 28, revelationType: "Meccan" },
  { number: 73, name: "Al-Muzzammil", arabicName: "المزمل", englishName: "The Enshrouded One", ayahsCount: 20, revelationType: "Meccan" },
  { number: 74, name: "Al-Muddaththir", arabicName: "المدثر", englishName: "The Cloaked One", ayahsCount: 56, revelationType: "Meccan" },
  { number: 75, name: "Al-Qiyamah", arabicName: "القيامة", englishName: "The Resurrection", ayahsCount: 40, revelationType: "Meccan" },
  { number: 76, name: "Al-Insan", arabicName: "الانسان", englishName: "The Man", ayahsCount: 31, revelationType: "Medinan" },
  { number: 77, name: "Al-Mursalat", arabicName: "المرسلات", englishName: "The Emissaries", ayahsCount: 50, revelationType: "Meccan" },
  { number: 78, name: "An-Naba", arabicName: "النبإ", englishName: "The Tidings", ayahsCount: 40, revelationType: "Meccan" },
  { number: 79, name: "An-Nazi'at", arabicName: "النازعات", englishName: "Those Who Drag Forth", ayahsCount: 46, revelationType: "Meccan" },
  { number: 80, name: "Abasa", arabicName: "عبس", englishName: "He Frowned", ayahsCount: 42, revelationType: "Meccan" },
  { number: 81, name: "At-Takwir", arabicName: "التكوير", englishName: "The Overthrowing", ayahsCount: 29, revelationType: "Meccan" },
  { number: 82, name: "Al-Infitar", arabicName: "الإنفطار", englishName: "The Cleaving", ayahsCount: 19, revelationType: "Meccan" },
  { number: 83, name: "Al-Mutaffifin", arabicName: "المطففين", englishName: "The Defrauding", ayahsCount: 36, revelationType: "Meccan" },
  { number: 84, name: "Al-Inshiqaq", arabicName: "الإنشقاق", englishName: "The Sundering", ayahsCount: 25, revelationType: "Meccan" },
  { number: 85, name: "Al-Buruj", arabicName: "البروج", englishName: "The Mansions of the Stars", ayahsCount: 22, revelationType: "Meccan" },
  { number: 86, name: "At-Tariq", arabicName: "الطارق", englishName: "The Nightcommer", ayahsCount: 17, revelationType: "Meccan" },
  { number: 87, name: "Al-A'la", arabicName: "الأعلى", englishName: "The Most High", ayahsCount: 19, revelationType: "Meccan" },
  { number: 88, name: "Al-Ghashiyah", arabicName: "الغاشية", englishName: "The Overwhelming", ayahsCount: 26, revelationType: "Meccan" },
  { number: 89, name: "Al-Fajr", arabicName: "الفجر", englishName: "The Dawn", ayahsCount: 30, revelationType: "Meccan" },
  { number: 90, name: "Al-Balad", arabicName: "البلد", englishName: "The City", ayahsCount: 20, revelationType: "Meccan" },
  { number: 91, name: "Ash-Shams", arabicName: "الشمس", englishName: "The Sun", ayahsCount: 15, revelationType: "Meccan" },
  { number: 92, name: "Al-Layl", arabicName: "الليل", englishName: "The Night", ayahsCount: 21, revelationType: "Meccan" },
  { number: 93, name: "Ad-Duhaa", arabicName: "الضحى", englishName: "The Morning Hours", ayahsCount: 11, revelationType: "Meccan" },
  { number: 94, name: "Ash-Sharh", arabicName: "الشرح", englishName: "The Relief", ayahsCount: 8, revelationType: "Meccan" },
  { number: 95, name: "At-Tin", arabicName: "التين", englishName: "The Fig", ayahsCount: 8, revelationType: "Meccan" },
  { number: 96, name: "Al-'Alaq", arabicName: "العلق", englishName: "The Clot", ayahsCount: 19, revelationType: "Meccan" },
  { number: 97, name: "Al-Qadr", arabicName: "القدر", englishName: "The Power", ayahsCount: 5, revelationType: "Meccan" },
  { number: 98, name: "Al-Bayyinah", arabicName: "البينة", englishName: "The Clear Proof", ayahsCount: 8, revelationType: "Medinan" },
  { number: 99, name: "Az-Zalzalah", arabicName: "الزلزلة", englishName: "The Earthquake", ayahsCount: 8, revelationType: "Medinan" },
  { number: 100, name: "Al-'Adiyat", arabicName: "العاديات", englishName: "The Courser", ayahsCount: 11, revelationType: "Meccan" },
  { number: 101, name: "Al-Qari'ah", arabicName: "القارعة", englishName: "The Calamity", ayahsCount: 11, revelationType: "Meccan" },
  { number: 102, name: "At-Takathur", arabicName: "التكاثر", englishName: "The Rivalry in World Increase", ayahsCount: 8, revelationType: "Meccan" },
  { number: 103, name: "Al-'Asr", arabicName: "العصر", englishName: "The Declining Day", ayahsCount: 3, revelationType: "Meccan" },
  { number: 104, name: "Al-Humazah", arabicName: "الهمزة", englishName: "The Traducer", ayahsCount: 9, revelationType: "Meccan" },
  { number: 105, name: "Al-Fil", arabicName: "الفيل", englishName: "The Elephant", ayahsCount: 5, revelationType: "Meccan" },
  { number: 106, name: "Quraysh", arabicName: "قريش", englishName: "Quraysh", ayahsCount: 4, revelationType: "Meccan" },
  { number: 107, name: "Al-Ma'un", arabicName: "الماعون", englishName: "The Small Kindnesses", ayahsCount: 7, revelationType: "Meccan" },
  { number: 108, name: "Al-Kawthar", arabicName: "الكوثر", englishName: "The Abundance", ayahsCount: 3, revelationType: "Meccan" },
  { number: 109, name: "Al-Kafirun", arabicName: "الكافرون", englishName: "The Disbelievers", ayahsCount: 6, revelationType: "Meccan" },
  { number: 110, name: "An-Nasr", arabicName: "النصر", englishName: "The Divine Support", ayahsCount: 3, revelationType: "Medinan" },
  { number: 111, name: "Al-Masad", arabicName: "المسد", englishName: "The Palm Fiber", ayahsCount: 5, revelationType: "Meccan" },
  { number: 112, name: "Al-Ikhlas", arabicName: "الإخلاص", englishName: "The Sincerity", ayahsCount: 4, revelationType: "Meccan" },
  { number: 113, name: "Al-Falaq", arabicName: "الفلق", englishName: "The Daybreak", ayahsCount: 5, revelationType: "Meccan" },
  { number: 114, name: "An-Nas", arabicName: "الناس", englishName: "Mankind", ayahsCount: 6, revelationType: "Meccan" },
];

export const FALLBACK_SURAH_AYAHS: Record<number, AyahItem[]> = {
  1: [
    { numberInSurah: 1, arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", translation: "In the name of Allah, the Entirely Merciful, the Especially Merciful." },
    { numberInSurah: 2, arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", translation: "[All] praise is [due] to Allah, Lord of the worlds -" },
    { numberInSurah: 3, arabic: "الرَّحْمَٰنِ الرَّحِيمِ", translation: "The Entirely Merciful, the Especially Merciful," },
    { numberInSurah: 4, arabic: "مَالِكِ يَوْمِ الدِّينِ", translation: "Sovereign of the Day of Recompense." },
    { numberInSurah: 5, arabic: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", translation: "It is You we worship and You we ask for help." },
    { numberInSurah: 6, arabic: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", translation: "Guide us to the straight path -" },
    { numberInSurah: 7, arabic: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", translation: "The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray." },
  ],
  18: [
    { numberInSurah: 45, arabic: "وَاضْرِبْ لَهُم مَّثَلَ الْحَيَاةِ الدُّنْيَا كَمَاءٍ أَنزَلْنَاهُ مِنَ السَّمَاءِ فَاخْتَلَطَ بِهِ نَبَاتُ الْأَرْضِ فَأَصْبَحَ هَشِيمًا تَذْرُوهُ الرِّيَاحُ ۗ وَكَانَ اللَّهُ عَلَىٰ كُلِّ شَيْءٍ مُّقْتَدِرًا", translation: "And present to them the example of the life of this world, [its being] like rain which We send down from the sky, and the vegetation of the earth mingles with it and [then] it becomes dry remnants, scattered by the winds. And Allah is ever, over all things, Perfect in Ability." },
    { numberInSurah: 46, arabic: "الْمَالُ وَالْبَنُونَ زِينَةُ الْحَيَاةِ الدُّنْيَا ۖ وَالْبَاقِيَاتُ الصَّالِحَاتُ خَيْرٌ عِندَ رَبِّكَ ثَوَابًا وَخَيْرٌ أَمَلًا", translation: "Wealth and children are [but] adornment of the worldly life. But the enduring good deeds are better to your Lord for reward and better for [one's] hope." },
  ],
  112: [
    { numberInSurah: 1, arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ", translation: "Say, 'He is Allah, [who is] One," },
    { numberInSurah: 2, arabic: "اللَّهُ الصَّمَدُ", translation: "Allah, the Eternal Refuge." },
    { numberInSurah: 3, arabic: "لَمْ يَلِدْ وَلَمْ يُولَدْ", translation: "He neither begets nor is born," },
    { numberInSurah: 4, arabic: "وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", translation: "Nor is there to Him any equivalent.'" },
  ],
  113: [
    { numberInSurah: 1, arabic: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", translation: "Say, 'I seek refuge in the Lord of daybreak" },
    { numberInSurah: 2, arabic: "مِن شَرِّ مَا خَلَقَ", translation: "From the evil of that which He created" },
    { numberInSurah: 3, arabic: "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", translation: "And from the evil of darkness when it settles" },
    { numberInSurah: 4, arabic: "وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", translation: "And from the evil of the blowers in knots" },
    { numberInSurah: 5, arabic: "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", translation: "And from the evil of an envier when he envies.'" },
  ],
  114: [
    { numberInSurah: 1, arabic: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", translation: "Say, 'I seek refuge in the Lord of mankind," },
    { numberInSurah: 2, arabic: "مَلِكِ النَّاسِ", translation: "The Sovereign of mankind." },
    { numberInSurah: 3, arabic: "إِلَٰهِ النَّاسِ", translation: "The God of mankind," },
    { numberInSurah: 4, arabic: "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", translation: "From the evil of the retreating whisperer -" },
    { numberInSurah: 5, arabic: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", translation: "Who whispers [evil] into the breasts of mankind -" },
    { numberInSurah: 6, arabic: "مِنَ الْجِنَّةِ وَالنَّاسِ", translation: "From among the jinn and mankind.'" },
  ],
};

export type TranslationEdition = "sahih" | "khattab";

export const TRANSLATION_EDITIONS: Record<
  TranslationEdition,
  { id: number; label: string }
> = {
  sahih: { id: 20, label: "Sahih International" },
  khattab: { id: 131, label: "The Clear Quran (Dr. Mustafa Khattab)" },
};

export function toArabicIndicDigits(num: number): string {
  const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(num)
    .split("")
    .map((d) => digits[Number(d)] ?? d)
    .join("");
}

function cleanTranslationText(raw: string): string {
  return raw
    .replace(/<sup[^>]*>.*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const BISMILLAH_PREFIX = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";

function stripLeadingBismillah(text: string, surahNumber: number, ayahNum: number): string {
  if (surahNumber === 1 || ayahNum !== 1) return text;
  if (text.startsWith(BISMILLAH_PREFIX)) {
    return text.slice(BISMILLAH_PREFIX.length).trim();
  }
  return text;
}

export async function fetchSurahAyahs(
  surahNumber: number,
  edition: TranslationEdition = "sahih"
): Promise<AyahItem[] | null> {
  const translationId = TRANSLATION_EDITIONS[edition].id;
  const cacheKey = `istiqamah-quran-v3-${surahNumber}-${translationId}`;

  if (typeof window !== "undefined") {
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as AyahItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore cache errors
    }
  }

  try {
    const res = await fetch(
      `https://api.quran.com/api/v4/verses/by_chapter/${surahNumber}?language=en&words=true&word_fields=text_uthmani&translations=${translationId}&fields=text_uthmani&per_page=300`
    );
    if (!res.ok) throw new Error("Failed to fetch surah");
    const json = await res.json();
    const verses = json?.verses ?? [];

    const combined: AyahItem[] = verses.map(
      (v: {
        verse_number: number;
        verse_key?: string;
        text_uthmani: string;
        translations?: Array<{ text: string }>;
        words?: Array<{
          char_type_name?: string;
          text_uthmani?: string;
          text?: string;
          translation?: { text?: string };
        }>;
      }) => {
        const numInSurah = v.verse_key
          ? Number(v.verse_key.split(":")[1])
          : v.verse_number;
        const words: WordItem[] = (v.words ?? [])
          .filter((w) => w.char_type_name !== "end")
          .map((w) => ({
            arabic: w.text_uthmani ?? w.text ?? "",
            translation: w.translation?.text ?? "",
          }))
          .filter((w) => w.arabic.length > 0);

        return {
          numberInSurah: numInSurah,
          arabic: stripLeadingBismillah(v.text_uthmani ?? "", surahNumber, numInSurah),
          translation: cleanTranslationText(v.translations?.[0]?.text ?? ""),
          words: words.length > 0 ? words : undefined,
        };
      }
    );

    if (combined.length > 0) {
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(cacheKey, JSON.stringify(combined));
        } catch {
          // ignore storage quota errors
        }
      }
      return combined;
    }
  } catch {
    // fall back to built-in verified ayahs only if we have that exact surah
  }

  return FALLBACK_SURAH_AYAHS[surahNumber] ?? null;
}
