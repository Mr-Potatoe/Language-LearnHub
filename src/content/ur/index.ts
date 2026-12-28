import { byId, toItems, toNumerals, withPrefix } from '../helpers'
import type { Course, Item } from '../types'

/* ---------- Letters ---------- */

// Nastaliq has no stretch character, so an invisible joiner is used to show joined shapes.
const JOIN = '\u200D'

/** These never join to the letter after them. */
const NON_JOINING = new Set(['ا', 'د', 'ڈ', 'ذ', 'ر', 'ڑ', 'ز', 'ژ', 'و'])
/** These only appear at the end of a word. */
const FINAL_ONLY = new Set(['ں', 'ے'])

function letterForms(letter: string): Item['forms'] {
  if (letter === 'ء') return undefined
  const alone = { label: 'Alone', text: letter }
  const end = { label: 'End', text: JOIN + letter }
  if (FINAL_ONLY.has(letter)) return [alone, end]
  const joins = !NON_JOINING.has(letter)
  return [
    alone,
    { label: 'Start', text: joins ? letter + JOIN : letter },
    { label: 'Middle', text: joins ? JOIN + letter + JOIN : JOIN + letter },
    end,
  ]
}

function letter(
  id: string,
  target: string,
  name: string,
  sound: string,
  note: string,
  example: [target: string, translit: string, gloss: string],
  silent = false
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
    silent,
  }
}

const letters: Item[] = [
  letter('alif', 'ا', 'alif', 'a / ā', 'A long “a”, as in “father”. At the start of a word it can carry any short vowel.', ['انار', 'anār', 'pomegranate']),
  letter('be', 'ب', 'be', 'b', 'Like “b” in “book”. One dot below.', ['بلی', 'billī', 'cat']),
  letter('pe', 'پ', 'pe', 'p', 'Like “p” in “spin”. Three dots below. Arabic does not have this letter.', ['پانی', 'pānī', 'water']),
  letter('te', 'ت', 'te', 't', 'A soft “t” with the tongue against the teeth. Two dots above.', ['تارا', 'tārā', 'star']),
  letter('tte', 'ٹ', 'ṭe', 'ṭ', 'A hard “t” with the tongue curled back. The small mark on top is a tiny ط.', ['ٹماٹر', 'ṭamāṭar', 'tomato']),
  letter('se', 'ث', 'se', 's', 'Like “s” in “sun”. Three dots above. Found in words from Arabic.', ['ثواب', 'sawāb', 'reward for a good deed']),
  letter('jim', 'ج', 'jīm', 'j', 'Like “j” in “jam”. One dot inside the curve.', ['جوتا', 'jūtā', 'shoe']),
  letter('che', 'چ', 'che', 'ch', 'Like “ch” in “chair”. Three dots inside the curve.', ['چاند', 'chānd', 'moon']),
  letter('bari-he', 'ح', 'baṛī he', 'h', 'Like “h” in “hat”. The name means “big he”. No dot.', ['حلوہ', 'halwa', 'halwa, a sweet dish']),
  letter('khe', 'خ', 'khe', 'kh', 'Like “ch” in the Scottish “loch”. One dot above.', ['خرگوش', 'khargosh', 'rabbit']),
  letter('dal', 'د', 'dāl', 'd', 'A soft “d” with the tongue against the teeth.', ['دل', 'dil', 'heart']),
  letter('ddal', 'ڈ', 'ḍāl', 'ḍ', 'A hard “d” with the tongue curled back.', ['ڈاک', 'ḍāk', 'post']),
  letter('zal', 'ذ', 'zāl', 'z', 'Like “z” in “zoo”. Same shape as dāl, plus a dot.', ['ذائقہ', 'zāiqa', 'taste']),
  letter('re', 'ر', 're', 'r', 'A quick tapped “r”.', ['رات', 'rāt', 'night']),
  letter('rre', 'ڑ', 'ṛe', 'ṛ', 'Curl the tongue back and flick it forward. It never starts a word.', ['پہاڑ', 'pahāṛ', 'mountain']),
  letter('ze', 'ز', 'ze', 'z', 'Like “z” in “zoo”. The most common of Urdu’s “z” letters.', ['زمین', 'zamīn', 'ground']),
  letter('zhe', 'ژ', 'zhe', 'zh', 'Like “s” in “pleasure”. A rare letter.', ['ژالہ', 'zhāla', 'hail']),
  letter('sin', 'س', 'sīn', 's', 'Like “s” in “sun”. The most common of Urdu’s “s” letters.', ['سورج', 'sūraj', 'sun']),
  letter('shin', 'ش', 'shīn', 'sh', 'Like “sh” in “ship”. Three dots above.', ['شیر', 'sher', 'lion']),
  letter('suad', 'ص', 'suād', 's', 'Sounds the same as sīn. Found in words from Arabic.', ['صبح', 'subah', 'morning']),
  letter('zuad', 'ض', 'zuād', 'z', 'Sounds the same as ze. Found in words from Arabic.', ['ضرورت', 'zarūrat', 'need']),
  letter('toe', 'ط', 'toe', 't', 'Sounds the same as te.', ['طوطا', 'totā', 'parrot']),
  letter('zoe', 'ظ', 'zoe', 'z', 'Sounds the same as ze. Same shape as toe, plus a dot.', ['ظالم', 'zālim', 'cruel']),
  letter('ain', 'ع', 'ain', 'vowel', 'In Urdu it has no sound of its own. It carries or lengthens a vowel.', ['عینک', 'ainak', 'glasses']),
  letter('ghain', 'غ', 'ghain', 'gh', 'Like a French “r”. Same shape as ain, plus a dot.', ['غبارہ', 'ghubāra', 'balloon']),
  letter('fe', 'ف', 'fe', 'f', 'Like “f” in “fish”. One dot above.', ['فرش', 'farsh', 'floor']),
  letter('qaf', 'ق', 'qāf', 'q', 'A “k” from the very back of the mouth. Two dots above.', ['قلم', 'qalam', 'pen']),
  letter('kaf', 'ک', 'kāf', 'k', 'Like “k” in “skin”.', ['کتاب', 'kitāb', 'book']),
  letter('gaf', 'گ', 'gāf', 'g', 'Like “g” in “go”. Same shape as kāf, with a second stroke.', ['گلاب', 'gulāb', 'rose']),
  letter('lam', 'ل', 'lām', 'l', 'Like “l” in “lamp”.', ['لال', 'lāl', 'red']),
  letter('mim', 'م', 'mīm', 'm', 'Like “m” in “moon”.', ['مور', 'mor', 'peacock']),
  letter('nun', 'ن', 'nūn', 'n', 'Like “n” in “noon”. One dot above.', ['ناک', 'nāk', 'nose']),
  letter('nun-ghunna', 'ں', 'nūn ghunna', 'ṅ', 'No dot. The vowel before it is said through the nose, as in French “bon”.', ['ماں', 'māṅ', 'mother'], true),
  letter('vao', 'و', 'vāo', 'v / o / ū', 'Between “v” and “w”, or a long “o” or “oo”.', ['وقت', 'waqt', 'time']),
  letter('choti-he', 'ہ', 'choṭī he', 'h', 'Like “h” in “hat”. The name means “small he”. At the end of a word it often sounds like “a”.', ['ہاتھ', 'hāth', 'hand']),
  letter('do-chashmi-he', 'ھ', 'do chashmī he', 'breath', 'The name means “two-eyed he”. It adds a puff of air to the letter before it, so ب becomes بھ (bh).', ['بھائی', 'bhāī', 'brother'], true),
  letter('hamza', 'ء', 'hamza', 'break', 'Separates two vowels. It usually sits on top of another letter, as in ئ.', ['چائے', 'chāe', 'tea'], true),
  letter('choti-ye', 'ی', 'choṭī ye', 'y / ī', 'Like “y” in “yes”, or a long “ee” at the end of a word.', ['یاد', 'yād', 'memory']),
  letter('bari-ye', 'ے', 'baṛī ye', 'e / ai', 'A long “e”, close to “ay” in “day”. Only used at the end of a word.', ['لڑکے', 'laṛke', 'boys']),
]

function mark(id: string, target: string, name: string, sound: string, note: string, silent = false): Item {
  return { id: `mark-${id}`, kind: 'character', set: 'marks', target, gloss: name, translit: sound, note, silent }
}

/** Shown on the letter be. */
const marks: Item[] = [
  mark('zabar', 'بَ', 'zabar', 'ba', 'A stroke above adds a short “a”. Everyday Urdu leaves these marks out.'),
  mark('zer', 'بِ', 'zer', 'bi', 'A stroke below adds a short “i”.'),
  mark('pesh', 'بُ', 'pesh', 'bu', 'A small curl above adds a short “u”.'),
  mark('jazm', 'بْ', 'jazm', 'b', 'Shows that no vowel follows.', true),
  mark('tashdid', 'بّ', 'tashdīd', 'bb', 'The letter is held twice as long.', true),
  mark('madd', 'آ', 'alif madd', 'ā', 'An alif with a wave on top is a long “a” at the start of a word.'),
  mark('long-a', 'با', 'long a', 'bā', 'Add alif for a long “a”.'),
  mark('long-i', 'بی', 'long i', 'bī', 'Add choṭī ye for a long “ee”.'),
  mark('long-u', 'بو', 'long u', 'bū', 'Add vāo for a long “oo”. The same spelling can also be read “bo”.'),
  mark('long-e', 'بے', 'long e', 'be', 'Add baṛī ye for a long “e”, close to “bay”.'),
]

const numerals = toNumerals(
  '۰۱۲۳۴۵۶۷۸۹',
  ['sifr', 'ek', 'do', 'tīn', 'chār', 'pāṅch', 'chhe', 'sāt', 'āṭh', 'nau'],
  'Numbers are read left to right, even inside Urdu text.',
  false
)

/* ---------- Words and phrases ---------- */

const words: Item[] = [
  ...toItems('word', 'courtesy', [
    ['adab', 'آداب', 'ādāb', 'hello (respectful)', 'A polite greeting used by people of any faith.'],
    ['shukriya', 'شکریہ', 'shukriya', 'thank you'],
    ['main', 'میں', 'maiṅ', 'I'],
    ['aap', 'آپ', 'āp', 'you (polite)', 'Safe with everyone. Close friends use tum (تم).'],
    ['naam', 'نام', 'nām', 'name'],
  ]),
  ...toItems('word', 'numbers', [
    ['zero', 'صفر', 'sifr', 'zero'],
    ['one', 'ایک', 'ek', 'one'],
    ['two', 'دو', 'do', 'two'],
    ['three', 'تین', 'tīn', 'three'],
    ['four', 'چار', 'chār', 'four'],
    ['five', 'پانچ', 'pāṅch', 'five'],
    ['six', 'چھ', 'chhe', 'six'],
    ['seven', 'سات', 'sāt', 'seven'],
    ['eight', 'آٹھ', 'āṭh', 'eight'],
    ['nine', 'نو', 'nau', 'nine'],
    ['ten', 'دس', 'das', 'ten'],
  ]),
  ...toItems('word', 'people', [
    ['father', 'والد', 'wālid', 'father', 'At home, children often say abbū (ابو).'],
    ['mother', 'والدہ', 'wālida', 'mother', 'At home, children often say ammī (امی).'],
    ['brother', 'بھائی', 'bhāī', 'brother'],
    ['sister', 'بہن', 'bahan', 'sister'],
    ['son', 'بیٹا', 'beṭā', 'son'],
    ['daughter', 'بیٹی', 'beṭī', 'daughter'],
    ['man', 'آدمی', 'ādmī', 'man'],
    ['woman', 'عورت', 'aurat', 'woman'],
    ['boy', 'لڑکا', 'laṛkā', 'boy'],
    ['girl', 'لڑکی', 'laṛkī', 'girl'],
    ['friend', 'دوست', 'dost', 'friend'],
    ['family', 'خاندان', 'khāndān', 'family'],
  ]),
  ...toItems('word', 'food', [
    ['water', 'پانی', 'pānī', 'water'],
    ['bread', 'روٹی', 'roṭī', 'bread', 'A round flatbread eaten with most meals.'],
    ['milk', 'دودھ', 'dūdh', 'milk'],
    ['tea', 'چائے', 'chāe', 'tea'],
    ['rice', 'چاول', 'chāwal', 'rice'],
    ['sugar', 'چینی', 'chīnī', 'sugar'],
    ['meat', 'گوشت', 'gosht', 'meat'],
    ['fish', 'مچھلی', 'machhlī', 'fish'],
    ['lentils', 'دال', 'dāl', 'lentils'],
    ['apple', 'سیب', 'seb', 'apple'],
    ['mango', 'آم', 'ām', 'mango'],
    ['salt', 'نمک', 'namak', 'salt'],
  ]),
  ...toItems('word', 'places', [
    ['house', 'گھر', 'ghar', 'house'],
    ['school', 'اسکول', 'iskūl', 'school'],
    ['market', 'بازار', 'bāzār', 'market'],
    ['hospital', 'ہسپتال', 'haspatāl', 'hospital'],
    ['mosque', 'مسجد', 'masjid', 'mosque'],
    ['shop', 'دکان', 'dukān', 'shop'],
    ['car', 'گاڑی', 'gāṛī', 'car'],
    ['bus', 'بس', 'bas', 'bus'],
    ['train', 'ٹرین', 'ṭren', 'train'],
    ['hotel', 'ہوٹل', 'hoṭal', 'hotel', 'Often means a simple restaurant too.'],
    ['road', 'سڑک', 'saṛak', 'road'],
    ['city', 'شہر', 'shahr', 'city'],
  ]),
]

const phrases: Item[] = [
  ...toItems('phrase', 'greetings', [
    ['salam', 'السلام علیکم', 'assalāmu alaikum', 'peace be upon you', 'The usual greeting in Pakistan.'],
    ['salam-reply', 'وعلیکم السلام', 'wa alaikum assalām', 'and upon you, peace', 'The reply to assalāmu alaikum.'],
    ['welcome', 'خوش آمدید', 'khush āmdīd', 'welcome'],
    ['good-morning', 'صبح بخیر', 'subah bakhair', 'good morning'],
    ['good-night', 'شب بخیر', 'shab bakhair', 'good night'],
    ['please', 'براہِ کرم', 'barāh-e karam', 'please', 'Mostly used in polite requests and signs.'],
    ['yes', 'جی ہاں', 'jī hāṅ', 'yes (polite)'],
    ['no', 'جی نہیں', 'jī nahīṅ', 'no (polite)'],
    ['excuse-me', 'معاف کیجیے', 'muāf kījiye', 'excuse me, sorry'],
    ['no-problem', 'کوئی بات نہیں', 'koī bāt nahīṅ', 'no problem'],
    ['your-name', 'آپ کا نام کیا ہے؟', 'āp kā nām kyā hai?', 'what is your name?'],
    ['my-name', 'میرا نام سارہ ہے', 'merā nām Sāra hai', 'my name is Sara'],
    ['pleased', 'آپ سے مل کر خوشی ہوئی', 'āp se mil kar khushī huī', 'pleased to meet you'],
    ['how-are-you', 'آپ کیسے ہیں؟', 'āp kaise haiṅ?', 'how are you?', 'To a woman: āp kaisī haiṅ? (آپ کیسی ہیں؟)'],
    ['i-am-fine', 'میں ٹھیک ہوں', 'maiṅ ṭhīk hūṅ', 'I am fine'],
    ['and-you', 'اور آپ؟', 'aur āp?', 'and you?'],
    ['goodbye', 'خدا حافظ', 'khudā hāfiz', 'goodbye', 'Literally “may God protect you”. You will also hear Allāh hāfiz.'],
    ['meet-again', 'پھر ملیں گے', 'phir mileṅ ge', 'we will meet again'],
  ]),
  ...toItems('phrase', 'sentences', [
    ['this-brother', 'یہ میرا بھائی ہے', 'ye merā bhāī hai', 'this is my brother'],
    ['this-sister', 'یہ میری بہن ہے', 'ye merī bahan hai', 'this is my sister', '“My” is merī before a feminine word.'],
    ['this-friend', 'یہ میرا دوست ہے', 'ye merā dost hai', 'this is my friend'],
    ['have-brother', 'میرا ایک بھائی ہے', 'merā ek bhāī hai', 'I have one brother'],
    ['love-family', 'مجھے اپنے خاندان سے محبت ہے', 'mujhe apne khāndān se muhabbat hai', 'I love my family'],
    ['want-water', 'مجھے پانی چاہیے', 'mujhe pānī chāhiye', 'I want water'],
    ['want-tea', 'مجھے چائے چاہیے', 'mujhe chāe chāhiye', 'I want tea'],
    ['hungry', 'مجھے بھوک لگی ہے', 'mujhe bhūk lagī hai', 'I am hungry'],
    ['delicious', 'کھانا بہت مزیدار ہے', 'khānā bahut mazedār hai', 'the food is very tasty'],
    ['the-bill', 'بل لے آئیے', 'bil le āiye', 'please bring the bill'],
    ['where-market', 'بازار کہاں ہے؟', 'bāzār kahāṅ hai?', 'where is the market?'],
    ['where-hotel', 'ہوٹل کہاں ہے؟', 'hoṭal kahāṅ hai?', 'where is the hotel?'],
    ['go-school', 'میں اسکول جاتا ہوں', 'maiṅ iskūl jātā hūṅ', 'I go to school', 'A woman says jātī (جاتی).'],
    ['how-much', 'یہ کتنے کا ہے؟', 'ye kitne kā hai?', 'how much is this?'],
    ['dont-understand', 'مجھے سمجھ نہیں آیا', 'mujhe samajh nahīṅ āyā', 'I did not understand'],
    ['speak-english', 'کیا آپ انگریزی بولتے ہیں؟', 'kyā āp angrezī bolte haiṅ?', 'do you speak English?', 'To a woman: boltī haiṅ (بولتی ہیں).'],
  ]),
]

const letterIds = withPrefix('letter')
const markIds = withPrefix('mark')
const numeralIds = withPrefix('numeral')

const urdu: Course = {
  code: 'ur',
  name: 'Urdu',
  nativeName: 'اردو',
  dir: 'rtl',
  speechLocale: 'ur-PK',
  // Short vowels, tashdīd, jazm and the superscript alif.
  plain: (text) => text.replace(/[\u064B-\u0652\u0670]/g, ''),
  items: byId([...letters, ...marks, ...numerals, ...words, ...phrases]),
  scriptGuide: {
    navLabel: 'Alphabet',
    title: 'The Urdu alphabet',
    description: 'Urdu is written right to left in a sloping style called Nastaliq. Pick a letter to hear it, see how it joins and trace it.',
    sections: [
      { title: 'Letters', itemIds: letters.map((i) => i.id) },
      { title: 'Vowels', itemIds: marks.map((i) => i.id) },
      { title: 'Numerals', itemIds: numerals.map((i) => i.id) },
    ],
  },
  units: [
    {
      id: 'alphabet-1',
      title: 'First letters',
      nativeTitle: 'حروف',
      description: 'Letters grouped by shape, from alif to zhe.',
      tile: 'teal',
      lessons: [
        { id: 'letters-1', title: 'Alif and the boat', itemIds: letterIds('alif', 'be', 'pe') },
        { id: 'letters-2', title: 'More boats', itemIds: letterIds('te', 'tte', 'se') },
        { id: 'letters-3', title: 'The hook shape', itemIds: letterIds('jim', 'che', 'bari-he', 'khe') },
        { id: 'letters-4', title: 'The dāl family', itemIds: letterIds('dal', 'ddal', 'zal') },
        { id: 'letters-5', title: 'The re family', itemIds: letterIds('re', 'rre', 'ze', 'zhe') },
      ],
    },
    {
      id: 'alphabet-2',
      title: 'Finish the alphabet',
      nativeTitle: 'حروفِ تہجی',
      description: 'From sīn to baṛī ye, including the letters only Urdu needs.',
      tile: 'lapis',
      lessons: [
        { id: 'letters-6', title: 'Teeth and loops', itemIds: letterIds('sin', 'shin', 'suad', 'zuad') },
        { id: 'letters-7', title: 'Toe and ain', itemIds: letterIds('toe', 'zoe', 'ain', 'ghain') },
        { id: 'letters-8', title: 'From fe to gāf', itemIds: letterIds('fe', 'qaf', 'kaf', 'gaf') },
        { id: 'letters-9', title: 'From lām to nūn', itemIds: letterIds('lam', 'mim', 'nun', 'nun-ghunna') },
        { id: 'letters-10', title: 'Vāo and two kinds of he', itemIds: letterIds('vao', 'choti-he', 'do-chashmi-he') },
        { id: 'letters-11', title: 'Hamza and ye', itemIds: letterIds('hamza', 'choti-ye', 'bari-ye') },
      ],
    },
    {
      id: 'vowels',
      title: 'Vowels',
      nativeTitle: 'اعراب',
      description: 'The marks for short vowels and the letters for long ones.',
      tile: 'pomegranate',
      lessons: [
        { id: 'marks-1', title: 'Short vowels', itemIds: markIds('zabar', 'zer', 'pesh', 'jazm', 'tashdid') },
        { id: 'marks-2', title: 'Long vowels', itemIds: markIds('madd', 'long-a', 'long-i', 'long-u', 'long-e') },
      ],
    },
    {
      id: 'greetings',
      title: 'Greetings',
      nativeTitle: 'سلام دعا',
      description: 'Say hello, be polite and introduce yourself.',
      tile: 'saffron',
      lessons: [
        { id: 'greetings-1', title: 'Say hello', itemIds: ['salam', 'salam-reply', 'adab', 'welcome', 'good-morning', 'good-night'] },
        { id: 'greetings-2', title: 'Be polite', itemIds: ['shukriya', 'please', 'yes', 'no', 'excuse-me', 'no-problem'] },
        { id: 'greetings-3', title: 'Introduce yourself', itemIds: ['main', 'aap', 'naam', 'your-name', 'my-name', 'pleased'] },
        { id: 'greetings-4', title: 'How are you?', itemIds: ['how-are-you', 'i-am-fine', 'and-you', 'goodbye', 'meet-again'] },
      ],
    },
    {
      id: 'numbers',
      title: 'Numbers',
      nativeTitle: 'گنتی',
      description: 'Count to ten and read Urdu numerals.',
      tile: 'teal',
      lessons: [
        { id: 'numbers-1', title: 'Zero to five', itemIds: ['zero', 'one', 'two', 'three', 'four', 'five'] },
        { id: 'numbers-2', title: 'Six to ten', itemIds: ['six', 'seven', 'eight', 'nine', 'ten'] },
        { id: 'numerals-1', title: 'Numerals one to five', itemIds: numeralIds('1', '2', '3', '4', '5') },
        { id: 'numerals-2', title: 'Numerals six to nine, and zero', itemIds: numeralIds('6', '7', '8', '9', '0') },
      ],
    },
    {
      id: 'family',
      title: 'Family and people',
      nativeTitle: 'خاندان',
      description: 'Talk about the people around you.',
      tile: 'pomegranate',
      lessons: [
        { id: 'family-1', title: 'Close family', itemIds: ['father', 'mother', 'brother', 'sister', 'son', 'daughter'] },
        { id: 'family-2', title: 'People', itemIds: ['man', 'woman', 'boy', 'girl', 'friend', 'family'] },
        { id: 'family-3', title: 'This is my brother', itemIds: ['this-brother', 'this-sister', 'this-friend', 'have-brother', 'love-family'] },
      ],
    },
    {
      id: 'food',
      title: 'Food and drink',
      nativeTitle: 'کھانا پینا',
      description: 'Ask for tea, say you are hungry and praise the cook.',
      tile: 'saffron',
      lessons: [
        { id: 'food-1', title: 'On the table', itemIds: ['water', 'bread', 'milk', 'tea', 'rice', 'sugar'] },
        { id: 'food-2', title: 'At the market', itemIds: ['meat', 'fish', 'lentils', 'apple', 'mango', 'salt'] },
        { id: 'food-3', title: 'Order a meal', itemIds: ['want-water', 'want-tea', 'hungry', 'delicious', 'the-bill'] },
      ],
    },
    {
      id: 'town',
      title: 'Around town',
      nativeTitle: 'شہر میں',
      description: 'Find places, get around and ask for help.',
      tile: 'lapis',
      lessons: [
        { id: 'town-1', title: 'Places', itemIds: ['house', 'school', 'market', 'hospital', 'mosque', 'shop'] },
        { id: 'town-2', title: 'Getting around', itemIds: ['car', 'bus', 'train', 'hotel', 'road', 'city'] },
        { id: 'town-3', title: 'Ask the way', itemIds: ['where-market', 'where-hotel', 'go-school', 'how-much', 'dont-understand', 'speak-english'] },
      ],
    },
  ],
}

export default urdu
