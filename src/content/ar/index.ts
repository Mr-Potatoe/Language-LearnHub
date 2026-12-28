import type { Course, Item } from '../types'

/* ---------- Letters ---------- */

const TATWEEL = 'ـ'

/** Six letters never join to the letter after them. */
const NON_JOINING = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و'])

function letterForms(letter: string) {
  const joins = !NON_JOINING.has(letter)
  return [
    { label: 'Alone', text: letter },
    { label: 'Start', text: joins ? letter + TATWEEL : letter },
    { label: 'Middle', text: joins ? TATWEEL + letter + TATWEEL : TATWEEL + letter },
    { label: 'End', text: TATWEEL + letter },
  ]
}

function letter(
  id: string,
  target: string,
  name: string,
  sound: string,
  note: string,
  example: [target: string, translit: string, gloss: string]
): Item {
  return {
    id: `letter-${id}`,
    kind: 'character',
    set: 'letters',
    target,
    gloss: name,
    translit: sound,
    note,
    forms: letterForms(target),
    example: { target: example[0], translit: example[1], gloss: example[2] },
    traceable: true,
  }
}

const letters: Item[] = [
  letter('alif', 'ا', 'alif', 'ā', 'A long “a”, as in “father”.', ['بَاب', 'bāb', 'door']),
  letter('ba', 'ب', 'bāʾ', 'b', 'Like “b” in “book”. One dot below.', ['بَيْت', 'bayt', 'house']),
  letter('ta', 'ت', 'tāʾ', 't', 'Like “t” in “tea”. Two dots above.', ['تَمْر', 'tamr', 'dates']),
  letter('tha', 'ث', 'thāʾ', 'th', 'Like “th” in “think”. Three dots above.', ['ثَلْج', 'thalj', 'snow']),
  letter('jim', 'ج', 'jīm', 'j', 'Like “j” in “jam”. The dot sits inside the curve.', ['جَمَل', 'jamal', 'camel']),
  letter('hha', 'ح', 'ḥāʾ', 'ḥ', 'A breathy “h” from the throat, like fogging up a mirror. No dot.', ['حَلِيب', 'ḥalīb', 'milk']),
  letter('kha', 'خ', 'khāʾ', 'kh', 'Like “ch” in the Scottish “loch”. One dot above.', ['خُبْز', 'khubz', 'bread']),
  letter('dal', 'د', 'dāl', 'd', 'Like “d” in “door”.', ['دَرْس', 'dars', 'lesson']),
  letter('dhal', 'ذ', 'dhāl', 'dh', 'Like “th” in “this”. Same shape as dāl, plus a dot.', ['ذَهَب', 'dhahab', 'gold']),
  letter('ra', 'ر', 'rāʾ', 'r', 'A quick tapped “r”, as in Spanish “pero”.', ['رَمْل', 'raml', 'sand']),
  letter('zay', 'ز', 'zāy', 'z', 'Like “z” in “zoo”. Same shape as rāʾ, plus a dot.', ['زَيْت', 'zayt', 'oil']),
  letter('sin', 'س', 'sīn', 's', 'Like “s” in “sun”. Three small teeth.', ['سَمَك', 'samak', 'fish']),
  letter('shin', 'ش', 'shīn', 'sh', 'Like “sh” in “ship”. Three dots above the teeth.', ['شَمْس', 'shams', 'sun']),
  letter('sad', 'ص', 'ṣād', 'ṣ', 'A heavy “s”, said with the tongue low and the mouth round.', ['صَحْرَاء', 'ṣaḥrāʾ', 'desert']),
  letter('dad', 'ض', 'ḍād', 'ḍ', 'A heavy “d”. Arabic is known as “the language of ḍād”.', ['ضَوْء', 'ḍawʾ', 'light']),
  letter('tta', 'ط', 'ṭāʾ', 'ṭ', 'A heavy “t”, deeper than tāʾ.', ['طَرِيق', 'ṭarīq', 'road']),
  letter('zza', 'ظ', 'ẓāʾ', 'ẓ', 'A heavy version of “th” in “this”.', ['ظِلّ', 'ẓill', 'shade']),
  letter('ayn', 'ع', 'ʿayn', 'ʿ', 'A squeeze deep in the throat. English has no match, so listen closely.', ['عَيْن', 'ʿayn', 'eye']),
  letter('ghayn', 'غ', 'ghayn', 'gh', 'Like a French “r”. Same shape as ʿayn, plus a dot.', ['غَيْم', 'ghaym', 'clouds']),
  letter('fa', 'ف', 'fāʾ', 'f', 'Like “f” in “fish”. One dot above.', ['فِيل', 'fīl', 'elephant']),
  letter('qaf', 'ق', 'qāf', 'q', 'A “k” from the very back of the mouth. Two dots above.', ['قَمَر', 'qamar', 'moon']),
  letter('kaf', 'ك', 'kāf', 'k', 'Like “k” in “kite”.', ['كِتَاب', 'kitāb', 'book']),
  letter('lam', 'ل', 'lām', 'l', 'Like “l” in “lamp”.', ['لَيْل', 'layl', 'night']),
  letter('mim', 'م', 'mīm', 'm', 'Like “m” in “moon”.', ['مَاء', 'māʾ', 'water']),
  letter('nun', 'ن', 'nūn', 'n', 'Like “n” in “noon”. One dot above.', ['نَجْم', 'najm', 'star']),
  letter('ha', 'ه', 'hāʾ', 'h', 'A light “h”, as in “hat”.', ['هِلَال', 'hilāl', 'crescent']),
  letter('waw', 'و', 'wāw', 'w / ū', 'Like “w” in “wind”, or a long “oo”.', ['وَرْد', 'ward', 'roses']),
  letter('ya', 'ي', 'yāʾ', 'y / ī', 'Like “y” in “yes”, or a long “ee”. Two dots below.', ['يَد', 'yad', 'hand']),
]

function mark(id: string, target: string, name: string, sound: string, note: string, silent = false): Item {
  return { id: `mark-${id}`, kind: 'character', set: 'marks', target, gloss: name, translit: sound, note, silent }
}

/** Shown on the letter bāʾ, because a vowel mark always sits on a letter. */
const marks: Item[] = [
  mark('fatha', 'بَ', 'fatḥa', 'ba', 'A short stroke above adds a short “a”.'),
  mark('kasra', 'بِ', 'kasra', 'bi', 'A short stroke below adds a short “i”.'),
  mark('damma', 'بُ', 'ḍamma', 'bu', 'A small wāw above adds a short “u”.'),
  mark('sukun', 'بْ', 'sukūn', 'b', 'A small circle means no vowel follows.', true),
  mark('shadda', 'بّ', 'shadda', 'bb', 'A small “w” shape means the letter is held twice as long.', true),
  mark('long-a', 'بَا', 'long a', 'bā', 'Fatḥa followed by alif: hold the “a”.'),
  mark('long-i', 'بِي', 'long i', 'bī', 'Kasra followed by yāʾ: say “bee”.'),
  mark('long-u', 'بُو', 'long u', 'bū', 'Ḍamma followed by wāw: say “boo”.'),
]

const numerals: Item[] = (
  [
    ['٠', 'zero', 'ṣifr'],
    ['١', 'one', 'wāḥid'],
    ['٢', 'two', 'ithnān'],
    ['٣', 'three', 'thalātha'],
    ['٤', 'four', 'arbaʿa'],
    ['٥', 'five', 'khamsa'],
    ['٦', 'six', 'sitta'],
    ['٧', 'seven', 'sabʿa'],
    ['٨', 'eight', 'thamāniya'],
    ['٩', 'nine', 'tisʿa'],
  ] as const
).map(([target, gloss, translit], n) => ({
  id: `numeral-${n}`,
  kind: 'character',
  set: 'numerals',
  target,
  gloss,
  translit,
  note: 'Numbers are read left to right, even inside Arabic text.',
  // Zero is a single dot, too small to trace.
  traceable: n !== 0,
}))

/* ---------- Words and phrases ---------- */

type Entry = [id: string, target: string, translit: string, gloss: string, note?: string]

const toItems = (kind: 'word' | 'phrase', set: string, entries: Entry[]): Item[] =>
  entries.map(([id, target, translit, gloss, note]) => ({ id, kind, set, target, translit, gloss, note }))

const words: Item[] = [
  ...toItems('word', 'courtesy', [
    ['marhaban', 'مَرْحَبًا', 'marḥaban', 'hello'],
    ['shukran', 'شُكْرًا', 'shukran', 'thank you'],
    ['afwan', 'عَفْوًا', 'ʿafwan', 'you’re welcome'],
    ['naam', 'نَعَمْ', 'naʿam', 'yes'],
    ['la', 'لَا', 'lā', 'no'],
    ['asif', 'آسِف', 'āsif', 'sorry', 'A woman says āsifa (آسِفَة).'],
    ['ana', 'أَنَا', 'anā', 'I'],
    ['anta', 'أَنْتَ', 'anta', 'you (to a man)'],
    ['anti', 'أَنْتِ', 'anti', 'you (to a woman)'],
    ['tasharrafna', 'تَشَرَّفْنَا', 'tasharrafnā', 'pleased to meet you', 'Literally “we are honoured”.'],
  ]),
  ...toItems('word', 'numbers', [
    ['zero', 'صِفْر', 'ṣifr', 'zero', 'The English word “cipher” comes from this.'],
    ['one', 'وَاحِد', 'wāḥid', 'one'],
    ['two', 'اِثْنَان', 'ithnān', 'two'],
    ['three', 'ثَلَاثَة', 'thalātha', 'three'],
    ['four', 'أَرْبَعَة', 'arbaʿa', 'four'],
    ['five', 'خَمْسَة', 'khamsa', 'five'],
    ['six', 'سِتَّة', 'sitta', 'six'],
    ['seven', 'سَبْعَة', 'sabʿa', 'seven'],
    ['eight', 'ثَمَانِيَة', 'thamāniya', 'eight'],
    ['nine', 'تِسْعَة', 'tisʿa', 'nine'],
    ['ten', 'عَشَرَة', 'ʿashara', 'ten'],
  ]),
  ...toItems('word', 'people', [
    ['father', 'أَب', 'ab', 'father'],
    ['mother', 'أُمّ', 'umm', 'mother'],
    ['brother', 'أَخ', 'akh', 'brother'],
    ['sister', 'أُخْت', 'ukht', 'sister'],
    ['son', 'اِبْن', 'ibn', 'son'],
    ['daughter', 'بِنْت', 'bint', 'daughter', 'Also the everyday word for “girl”.'],
    ['man', 'رَجُل', 'rajul', 'man'],
    ['woman', 'اِمْرَأَة', 'imraʾa', 'woman'],
    ['boy', 'وَلَد', 'walad', 'boy'],
    ['friend', 'صَدِيق', 'ṣadīq', 'friend', 'For a female friend: ṣadīqa (صَدِيقَة).'],
    ['family', 'عَائِلَة', 'ʿāʾila', 'family'],
  ]),
  ...toItems('word', 'food', [
    ['water', 'مَاء', 'māʾ', 'water'],
    ['bread', 'خُبْز', 'khubz', 'bread'],
    ['milk', 'حَلِيب', 'ḥalīb', 'milk'],
    ['coffee', 'قَهْوَة', 'qahwa', 'coffee', 'The English word “coffee” traces back to this.'],
    ['tea', 'شَاي', 'shāy', 'tea'],
    ['dates', 'تَمْر', 'tamr', 'dates', 'Often served with coffee to welcome guests.'],
    ['rice', 'أَرُزّ', 'aruzz', 'rice'],
    ['fish', 'سَمَك', 'samak', 'fish'],
    ['chicken', 'دَجَاج', 'dajāj', 'chicken'],
    ['apples', 'تُفَّاح', 'tuffāḥ', 'apples'],
    ['bananas', 'مَوْز', 'mawz', 'bananas'],
    ['honey', 'عَسَل', 'ʿasal', 'honey'],
  ]),
  ...toItems('word', 'places', [
    ['house', 'بَيْت', 'bayt', 'house'],
    ['school', 'مَدْرَسَة', 'madrasa', 'school'],
    ['market', 'سُوق', 'sūq', 'market'],
    ['restaurant', 'مَطْعَم', 'maṭʿam', 'restaurant'],
    ['mosque', 'مَسْجِد', 'masjid', 'mosque'],
    ['hospital', 'مُسْتَشْفَى', 'mustashfā', 'hospital'],
    ['car', 'سَيَّارَة', 'sayyāra', 'car'],
    ['bus', 'حَافِلَة', 'ḥāfila', 'bus'],
    ['airport', 'مَطَار', 'maṭār', 'airport'],
    ['hotel', 'فُنْدُق', 'funduq', 'hotel'],
    ['road', 'طَرِيق', 'ṭarīq', 'road'],
    ['city', 'مَدِينَة', 'madīna', 'city'],
  ]),
]

const phrases: Item[] = [
  ...toItems('phrase', 'greetings', [
    ['salam', 'السَّلَامُ عَلَيْكُمْ', 'as-salāmu ʿalaykum', 'peace be upon you', 'The most common greeting, at any time of day.'],
    ['salam-reply', 'وَعَلَيْكُمُ السَّلَامُ', 'wa-ʿalaykumu s-salām', 'and upon you, peace', 'The reply to as-salāmu ʿalaykum.'],
    ['ahlan', 'أَهْلًا وَسَهْلًا', 'ahlan wa-sahlan', 'welcome'],
    ['good-morning', 'صَبَاحُ الْخَيْرِ', 'ṣabāḥu l-khayr', 'good morning'],
    ['good-evening', 'مَسَاءُ الْخَيْرِ', 'masāʾu l-khayr', 'good evening'],
    ['please', 'مِنْ فَضْلِكَ', 'min faḍlik', 'please', 'Written here as said to a man.'],
    ['your-name', 'مَا اسْمُكَ؟', 'mā smuk?', 'what is your name?', 'Written here as asked of a man.'],
    ['my-name', 'اِسْمِي سَارَة', 'ismī Sāra', 'my name is Sara'],
    ['how-are-you', 'كَيْفَ حَالُكَ؟', 'kayfa ḥāluk?', 'how are you?', 'Written here as asked of a man.'],
    ['i-am-well', 'أَنَا بِخَيْرٍ', 'anā bi-khayr', 'I am well'],
    ['praise', 'الْحَمْدُ لِلَّهِ', 'al-ḥamdu li-llāh', 'praise be to God', 'A very common answer to “how are you?”'],
    ['goodbye', 'مَعَ السَّلَامَةِ', 'maʿa s-salāma', 'goodbye', 'Literally “with safety”.'],
    ['until-we-meet', 'إِلَى اللِّقَاءِ', 'ilā l-liqāʾ', 'until we meet again'],
  ]),
  ...toItems('phrase', 'sentences', [
    ['this-brother', 'هَذَا أَخِي', 'hādhā akhī', 'this is my brother'],
    ['this-sister', 'هَذِهِ أُخْتِي', 'hādhihi ukhtī', 'this is my sister', 'Hādhihi is “this” for feminine words.'],
    ['this-friend', 'هَذَا صَدِيقِي', 'hādhā ṣadīqī', 'this is my friend'],
    ['love-family', 'أُحِبُّ عَائِلَتِي', 'uḥibbu ʿāʾilatī', 'I love my family'],
    ['have-siblings', 'عِنْدِي أَخٌ وَأُخْتٌ', 'ʿindī akhun wa-ukht', 'I have a brother and a sister'],
    ['want-water', 'أُرِيدُ مَاءً', 'urīdu māʾan', 'I want water'],
    ['want-coffee', 'أُرِيدُ قَهْوَةً مِنْ فَضْلِكَ', 'urīdu qahwatan min faḍlik', 'I want coffee, please'],
    ['hungry', 'أَنَا جَائِع', 'anā jāʾiʿ', 'I am hungry', 'A woman says anā jāʾiʿa (أَنَا جَائِعَة).'],
    ['delicious', 'الطَّعَامُ لَذِيذ', 'aṭ-ṭaʿāmu ladhīdh', 'the food is delicious'],
    ['the-bill', 'الْحِسَابَ مِنْ فَضْلِكَ', 'al-ḥisāb min faḍlik', 'the bill, please'],
    ['where-market', 'أَيْنَ السُّوقُ؟', 'ayna s-sūq?', 'where is the market?'],
    ['where-hotel', 'أَيْنَ الْفُنْدُقُ؟', 'ayna l-funduq?', 'where is the hotel?'],
    ['go-school', 'أَذْهَبُ إِلَى الْمَدْرَسَةِ', 'adhhabu ilā l-madrasa', 'I go to school'],
    ['how-much', 'بِكَمْ هَذَا؟', 'bi-kam hādhā?', 'how much is this?'],
    ['dont-understand', 'لَا أَفْهَمُ', 'lā afham', 'I do not understand'],
    ['speak-english', 'هَلْ تَتَكَلَّمُ الْإِنْجِلِيزِيَّةَ؟', 'hal tatakallamu l-inglīziyya?', 'do you speak English?'],
  ]),
]

const allItems = [...letters, ...marks, ...numerals, ...words, ...phrases]
const letterIds = (...ids: string[]) => ids.map((id) => `letter-${id}`)
const markIds = (...ids: string[]) => ids.map((id) => `mark-${id}`)

const arabic: Course = {
  code: 'ar',
  name: 'Arabic',
  nativeName: 'العربية',
  dir: 'rtl',
  speechLocale: 'ar-SA',
  // Short vowels, tanwīn, shadda, sukūn, dagger alif and tatweel.
  plain: (text) => text.replace(/[\u064B-\u0652\u0670\u0640]/g, ''),
  items: Object.fromEntries(allItems.map((item) => [item.id, item])),
  scriptGuide: {
    navLabel: 'Alphabet',
    title: 'The Arabic alphabet',
    description: 'Arabic is written right to left. Pick a letter to hear it, see how it joins and trace it.',
    sections: [
      { title: 'Letters', itemIds: letters.map((i) => i.id) },
      { title: 'Vowel marks', itemIds: marks.map((i) => i.id) },
      { title: 'Numerals', itemIds: numerals.map((i) => i.id) },
    ],
  },
  units: [
    {
      id: 'alphabet-1',
      title: 'First letters',
      nativeTitle: 'الحروف',
      description: 'Letters grouped by shape, so each new one is mostly familiar.',
      tile: 'teal',
      lessons: [
        { id: 'letters-1', title: 'The boat shape', itemIds: letterIds('alif', 'ba', 'ta', 'tha') },
        { id: 'letters-2', title: 'The hook shape', itemIds: letterIds('jim', 'hha', 'kha') },
        { id: 'letters-3', title: 'Letters that stand apart', itemIds: letterIds('dal', 'dhal', 'ra', 'zay') },
        { id: 'letters-4', title: 'Teeth and loops', itemIds: letterIds('sin', 'shin', 'sad', 'dad') },
      ],
    },
    {
      id: 'alphabet-2',
      title: 'Finish the alphabet',
      nativeTitle: 'الأبجدية',
      description: 'The last thirteen letters, then the marks that add vowels.',
      tile: 'lapis',
      lessons: [
        { id: 'letters-5', title: 'Deep sounds', itemIds: letterIds('tta', 'zza', 'ayn', 'ghayn') },
        { id: 'letters-6', title: 'From fāʾ to lām', itemIds: letterIds('fa', 'qaf', 'kaf', 'lam') },
        { id: 'letters-7', title: 'The final five', itemIds: letterIds('mim', 'nun', 'ha', 'waw', 'ya') },
        { id: 'marks-1', title: 'Short vowels', itemIds: markIds('fatha', 'kasra', 'damma', 'sukun', 'shadda') },
        { id: 'marks-2', title: 'Long vowels', itemIds: markIds('long-a', 'long-i', 'long-u') },
      ],
    },
    {
      id: 'greetings',
      title: 'Greetings',
      nativeTitle: 'التحيات',
      description: 'Say hello, be polite and introduce yourself.',
      tile: 'saffron',
      lessons: [
        { id: 'greetings-1', title: 'Say hello', itemIds: ['marhaban', 'salam', 'salam-reply', 'ahlan', 'good-morning', 'good-evening'] },
        { id: 'greetings-2', title: 'Be polite', itemIds: ['shukran', 'afwan', 'please', 'naam', 'la', 'asif'] },
        { id: 'greetings-3', title: 'Introduce yourself', itemIds: ['ana', 'anta', 'anti', 'your-name', 'my-name', 'tasharrafna'] },
        { id: 'greetings-4', title: 'How are you?', itemIds: ['how-are-you', 'i-am-well', 'praise', 'goodbye', 'until-we-meet'] },
      ],
    },
    {
      id: 'numbers',
      title: 'Numbers',
      nativeTitle: 'الأرقام',
      description: 'Count to ten and read prices, clocks and phone numbers.',
      tile: 'pomegranate',
      lessons: [
        { id: 'numbers-1', title: 'Zero to five', itemIds: ['zero', 'one', 'two', 'three', 'four', 'five'] },
        { id: 'numbers-2', title: 'Six to ten', itemIds: ['six', 'seven', 'eight', 'nine', 'ten'] },
        { id: 'numerals-1', title: 'Numerals ١ to ٥', itemIds: [1, 2, 3, 4, 5].map((n) => `numeral-${n}`) },
        { id: 'numerals-2', title: 'Numerals ٦ to ٩, and ٠', itemIds: [6, 7, 8, 9, 0].map((n) => `numeral-${n}`) },
      ],
    },
    {
      id: 'family',
      title: 'Family and people',
      nativeTitle: 'العائلة',
      description: 'Talk about the people around you.',
      tile: 'teal',
      lessons: [
        { id: 'family-1', title: 'Close family', itemIds: ['father', 'mother', 'brother', 'sister', 'son', 'daughter'] },
        { id: 'family-2', title: 'People', itemIds: ['man', 'woman', 'boy', 'friend', 'family'] },
        { id: 'family-3', title: 'This is my brother', itemIds: ['this-brother', 'this-sister', 'this-friend', 'love-family', 'have-siblings'] },
      ],
    },
    {
      id: 'food',
      title: 'Food and drink',
      nativeTitle: 'الطعام',
      description: 'Order a coffee, ask for the bill and say it was delicious.',
      tile: 'saffron',
      lessons: [
        { id: 'food-1', title: 'On the table', itemIds: ['water', 'bread', 'milk', 'coffee', 'tea', 'dates'] },
        { id: 'food-2', title: 'At the market', itemIds: ['rice', 'fish', 'chicken', 'apples', 'bananas', 'honey'] },
        { id: 'food-3', title: 'Order a meal', itemIds: ['want-water', 'want-coffee', 'hungry', 'delicious', 'the-bill'] },
      ],
    },
    {
      id: 'town',
      title: 'Around town',
      nativeTitle: 'في المدينة',
      description: 'Find places, get around and ask for help.',
      tile: 'lapis',
      lessons: [
        { id: 'town-1', title: 'Places', itemIds: ['house', 'school', 'market', 'restaurant', 'mosque', 'hospital'] },
        { id: 'town-2', title: 'Getting around', itemIds: ['car', 'bus', 'airport', 'hotel', 'road', 'city'] },
        { id: 'town-3', title: 'Ask the way', itemIds: ['where-market', 'where-hotel', 'go-school', 'how-much', 'dont-understand', 'speak-english'] },
      ],
    },
  ],
}

export default arabic
