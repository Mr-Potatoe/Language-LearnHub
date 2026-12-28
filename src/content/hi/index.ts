import { byId, toItems, toNumerals, withPrefix } from '../helpers'
import type { Course, Item } from '../types'

/* ---------- Letters ---------- */

function character(set: string) {
  return (
    id: string,
    target: string,
    name: string,
    sound: string,
    note: string,
    example: [target: string, translit: string, gloss: string]
  ): Item => ({
    id: `${set}-${id}`,
    kind: 'character',
    set,
    target,
    gloss: name,
    translit: sound,
    note,
    example: { target: example[0], translit: example[1], gloss: example[2] },
    traceable: true,
  })
}

const vowel = character('vowel')
const letter = character('letter')
const joined = character('joined')

const vowels: Item[] = [
  vowel('a', 'अ', 'short a', 'a', 'Like “a” in “about”.', ['अनार', 'anār', 'pomegranate']),
  vowel('aa', 'आ', 'long a', 'ā', 'Like “a” in “father”. It is अ with one more line.', ['आम', 'ām', 'mango']),
  vowel('i', 'इ', 'short i', 'i', 'Like “i” in “sit”.', ['इमली', 'imlī', 'tamarind']),
  vowel('ii', 'ई', 'long i', 'ī', 'Like “ee” in “see”. It is इ with a hook on top.', ['ईख', 'īkh', 'sugarcane']),
  vowel('u', 'उ', 'short u', 'u', 'Like “u” in “put”.', ['उल्लू', 'ullū', 'owl']),
  vowel('uu', 'ऊ', 'long u', 'ū', 'Like “oo” in “moon”. It is उ with a tail.', ['ऊन', 'ūn', 'wool']),
  vowel('ri', 'ऋ', 'ri', 'ri', 'Said like “ri” in “rip”. Counted as a vowel, and found in words from Sanskrit.', ['ऋषि', 'rishi', 'sage']),
  vowel('e', 'ए', 'e', 'e', 'Close to “ay” in “day”, but held steady.', ['एक', 'ek', 'one']),
  vowel('ai', 'ऐ', 'ai', 'ai', 'Close to “a” in “cat”. It is ए with a stroke on top.', ['ऐनक', 'ainak', 'glasses']),
  vowel('o', 'ओ', 'o', 'o', 'Like “o” in “go”, but held steady.', ['ओस', 'os', 'dew']),
  vowel('au', 'औ', 'au', 'au', 'Close to “aw” in “saw”.', ['औरत', 'aurat', 'woman']),
]

const consonants: Item[] = [
  letter('ka', 'क', 'ka', 'k', 'Like “k” in “skin”, with no puff of air. Every consonant includes a short “a”.', ['कमल', 'kamal', 'lotus']),
  letter('kha', 'ख', 'kha', 'kh', 'A “k” with a strong puff of air.', ['खरगोश', 'khargosh', 'rabbit']),
  letter('ga', 'ग', 'ga', 'g', 'Like “g” in “go”.', ['गमला', 'gamlā', 'flowerpot']),
  letter('gha', 'घ', 'gha', 'gh', 'A “g” with a puff of air.', ['घर', 'ghar', 'house']),
  letter('nga', 'ङ', 'ṅa', 'ṅ', 'Like “ng” in “sing”. Modern Hindi nearly always writes it as a dot above the line.', ['रंग', 'raṅg', 'colour']),
  letter('cha', 'च', 'cha', 'ch', 'Like “ch” in “chair”, with no puff of air.', ['चम्मच', 'chammach', 'spoon']),
  letter('chha', 'छ', 'chha', 'chh', 'A “ch” with a strong puff of air.', ['छाता', 'chhātā', 'umbrella']),
  letter('ja', 'ज', 'ja', 'j', 'Like “j” in “jam”.', ['जल', 'jal', 'water']),
  letter('jha', 'झ', 'jha', 'jh', 'A “j” with a puff of air.', ['झंडा', 'jhaṇḍā', 'flag']),
  letter('nya', 'ञ', 'ña', 'ñ', 'Like “ny” in “canyon”. Modern Hindi nearly always writes it as a dot above the line.', ['पंजाब', 'pañjāb', 'Punjab']),
  letter('tta', 'ट', 'ṭa', 'ṭ', 'A hard “t” with the tongue curled back.', ['टमाटर', 'ṭamāṭar', 'tomato']),
  letter('ttha', 'ठ', 'ṭha', 'ṭh', 'The same curled “t”, with a puff of air.', ['ठंड', 'ṭhaṇḍ', 'cold']),
  letter('dda', 'ड', 'ḍa', 'ḍ', 'A hard “d” with the tongue curled back.', ['डर', 'ḍar', 'fear']),
  letter('ddha', 'ढ', 'ḍha', 'ḍh', 'The same curled “d”, with a puff of air.', ['ढोल', 'ḍhol', 'drum']),
  letter('nna', 'ण', 'ṇa', 'ṇ', 'An “n” with the tongue curled back. It does not start words.', ['बाण', 'bāṇ', 'arrow']),
  letter('ta', 'त', 'ta', 't', 'A soft “t” with the tongue against the teeth.', ['तारा', 'tārā', 'star']),
  letter('tha', 'थ', 'tha', 'th', 'A soft “t” with a puff of air. It is not the “th” in “think”.', ['थाली', 'thālī', 'plate']),
  letter('da', 'द', 'da', 'd', 'A soft “d” with the tongue against the teeth.', ['दरवाज़ा', 'darvāzā', 'door']),
  letter('dha', 'ध', 'dha', 'dh', 'A soft “d” with a puff of air.', ['धूप', 'dhūp', 'sunshine']),
  letter('na', 'न', 'na', 'n', 'Like “n” in “noon”.', ['नाक', 'nāk', 'nose']),
  letter('pa', 'प', 'pa', 'p', 'Like “p” in “spin”, with no puff of air.', ['पतंग', 'pataṅg', 'kite']),
  letter('pha', 'फ', 'pha', 'ph', 'A “p” with a strong puff of air.', ['फल', 'phal', 'fruit']),
  letter('ba', 'ब', 'ba', 'b', 'Like “b” in “book”. It is व with a line through the loop.', ['बकरी', 'bakrī', 'goat']),
  letter('bha', 'भ', 'bha', 'bh', 'A “b” with a puff of air. The top line is broken.', ['भालू', 'bhālū', 'bear']),
  letter('ma', 'म', 'ma', 'm', 'Like “m” in “moon”. Its top line is closed, unlike भ.', ['मछली', 'machhlī', 'fish']),
  letter('ya', 'य', 'ya', 'y', 'Like “y” in “yes”.', ['यात्रा', 'yātrā', 'journey']),
  letter('ra', 'र', 'ra', 'r', 'A quick tapped “r”.', ['रात', 'rāt', 'night']),
  letter('la', 'ल', 'la', 'l', 'Like “l” in “lamp”.', ['लाल', 'lāl', 'red']),
  letter('va', 'व', 'va', 'v', 'Between “v” and “w”.', ['वन', 'van', 'forest']),
  letter('sha', 'श', 'sha', 'sh', 'Like “sh” in “ship”.', ['शेर', 'sher', 'lion']),
  letter('ssa', 'ष', 'ṣa', 'ṣ', 'Most speakers say it just like श. Found in words from Sanskrit.', ['षट्कोण', 'ṣaṭkoṇ', 'hexagon']),
  letter('sa', 'स', 'sa', 's', 'Like “s” in “sun”.', ['सूरज', 'sūraj', 'sun']),
  letter('ha', 'ह', 'ha', 'h', 'Like “h” in “hat”.', ['हाथ', 'hāth', 'hand']),
  letter('rra', 'ड़', 'ṛa', 'ṛ', 'Curl the tongue back and flick it forward. It is ड with a dot.', ['सड़क', 'saṛak', 'road']),
  letter('rrha', 'ढ़', 'ṛha', 'ṛh', 'The same flick with a puff of air. It is ढ with a dot.', ['पढ़ना', 'paṛhnā', 'to read']),
  letter('za', 'ज़', 'za', 'z', 'Like “z” in “zoo”. It is ज with a dot.', ['ज़मीन', 'zamīn', 'ground']),
  letter('fa', 'फ़', 'fa', 'f', 'Like “f” in “fish”. It is फ with a dot.', ['फ़िल्म', 'film', 'film']),
]

function sign(id: string, target: string, name: string, note: string): Item {
  return { id: `sign-${id}`, kind: 'character', set: 'signs', target, gloss: name, translit: name, note }
}

/** Vowels change shape when they follow a consonant. Shown on the letter ka. */
const signs: Item[] = [
  sign('aa', 'का', 'kā', 'A line after the letter turns “ka” into “kā”.'),
  sign('i', 'कि', 'ki', 'This sign is written before the letter but said after it.'),
  sign('ii', 'की', 'kī', 'The sign for a long “ee” comes after the letter.'),
  sign('u', 'कु', 'ku', 'A small curl below adds a short “u”.'),
  sign('uu', 'कू', 'kū', 'The curl below turns the other way for a long “oo”.'),
  sign('e', 'के', 'ke', 'One stroke above the line adds “e”.'),
  sign('ai', 'कै', 'kai', 'Two strokes above the line add “ai”.'),
  sign('o', 'को', 'ko', 'A line with one stroke adds “o”.'),
  sign('au', 'कौ', 'kau', 'A line with two strokes adds “au”.'),
  sign('n', 'कं', 'kaṅ', 'A dot above the line adds a nasal “n” or “m”.'),
]

/** Consonants with no vowel between them merge into one shape. */
const conjuncts: Item[] = [
  joined('ksha', 'क्ष', 'ksha', 'ksh', 'क and ष together.', ['क्षमा', 'kshamā', 'forgiveness']),
  joined('tra', 'त्र', 'tra', 'tr', 'त and र together.', ['मित्र', 'mitra', 'friend']),
  joined('gya', 'ज्ञ', 'gya', 'gy', 'ज and ञ together, but said “gya”.', ['ज्ञान', 'gyān', 'knowledge']),
  joined('shra', 'श्र', 'shra', 'shr', 'श and र together.', ['श्रम', 'shram', 'labour']),
]

const numerals = toNumerals(
  '०१२३४५६७८९',
  ['shūnya', 'ek', 'do', 'tīn', 'chār', 'pāṅch', 'chhah', 'sāt', 'āṭh', 'nau'],
  'You will see both these and the digits 0 to 9 in India.'
)

/* ---------- Words and phrases ---------- */

const words: Item[] = [
  ...toItems('word', 'courtesy', [
    ['namaste', 'नमस्ते', 'namaste', 'hello', 'Works at any time of day, and for goodbye too.'],
    ['namaskar', 'नमस्कार', 'namaskār', 'greetings (formal)'],
    ['good-morning', 'सुप्रभात', 'suprabhāt', 'good morning', 'Formal. In daily life most people just say namaste.'],
    ['thanks', 'धन्यवाद', 'dhanyavād', 'thank you', 'Among friends you will also hear shukriyā (शुक्रिया).'],
    ['please', 'कृपया', 'kripayā', 'please', 'Mostly used in polite requests and signs.'],
    ['main', 'मैं', 'maiṅ', 'I'],
    ['aap', 'आप', 'āp', 'you (polite)', 'Safe with everyone. Close friends use tum (तुम).'],
    ['naam', 'नाम', 'nām', 'name'],
    ['goodbye', 'अलविदा', 'alvidā', 'goodbye'],
  ]),
  ...toItems('word', 'numbers', [
    ['zero', 'शून्य', 'shūnya', 'zero'],
    ['one', 'एक', 'ek', 'one'],
    ['two', 'दो', 'do', 'two'],
    ['three', 'तीन', 'tīn', 'three'],
    ['four', 'चार', 'chār', 'four'],
    ['five', 'पाँच', 'pāṅch', 'five'],
    ['six', 'छह', 'chhah', 'six'],
    ['seven', 'सात', 'sāt', 'seven'],
    ['eight', 'आठ', 'āṭh', 'eight'],
    ['nine', 'नौ', 'nau', 'nine'],
    ['ten', 'दस', 'das', 'ten'],
  ]),
  ...toItems('word', 'people', [
    ['father', 'पिता', 'pitā', 'father', 'At home, children often say pāpā (पापा).'],
    ['mother', 'माँ', 'māṅ', 'mother'],
    ['brother', 'भाई', 'bhāī', 'brother'],
    ['sister', 'बहन', 'bahan', 'sister'],
    ['son', 'बेटा', 'beṭā', 'son'],
    ['daughter', 'बेटी', 'beṭī', 'daughter'],
    ['man', 'आदमी', 'ādmī', 'man'],
    ['woman', 'औरत', 'aurat', 'woman'],
    ['boy', 'लड़का', 'laṛkā', 'boy'],
    ['girl', 'लड़की', 'laṛkī', 'girl'],
    ['friend', 'दोस्त', 'dost', 'friend'],
    ['family', 'परिवार', 'parivār', 'family'],
  ]),
  ...toItems('word', 'food', [
    ['water', 'पानी', 'pānī', 'water'],
    ['bread', 'रोटी', 'roṭī', 'bread', 'A round flatbread eaten with most meals.'],
    ['milk', 'दूध', 'dūdh', 'milk'],
    ['tea', 'चाय', 'chāy', 'tea'],
    ['rice', 'चावल', 'chāval', 'rice'],
    ['sugar', 'चीनी', 'chīnī', 'sugar'],
    ['vegetables', 'सब्ज़ी', 'sabzī', 'vegetables'],
    ['fish', 'मछली', 'machhlī', 'fish'],
    ['lentils', 'दाल', 'dāl', 'lentils'],
    ['apple', 'सेब', 'seb', 'apple'],
    ['mango', 'आम', 'ām', 'mango'],
    ['salt', 'नमक', 'namak', 'salt'],
  ]),
  ...toItems('word', 'places', [
    ['house', 'घर', 'ghar', 'house'],
    ['school', 'स्कूल', 'skūl', 'school'],
    ['market', 'बाज़ार', 'bāzār', 'market'],
    ['hospital', 'अस्पताल', 'aspatāl', 'hospital'],
    ['temple', 'मंदिर', 'mandir', 'temple'],
    ['shop', 'दुकान', 'dukān', 'shop'],
    ['car', 'गाड़ी', 'gāṛī', 'car'],
    ['bus', 'बस', 'bas', 'bus'],
    ['train', 'ट्रेन', 'ṭren', 'train'],
    ['hotel', 'होटल', 'hoṭal', 'hotel'],
    ['road', 'सड़क', 'saṛak', 'road'],
    ['city', 'शहर', 'shahar', 'city'],
  ]),
]

const phrases: Item[] = [
  ...toItems('phrase', 'greetings', [
    ['welcome', 'स्वागत है', 'svāgat hai', 'welcome'],
    ['good-evening', 'शुभ संध्या', 'shubh sandhyā', 'good evening'],
    ['good-night', 'शुभ रात्रि', 'shubh rātri', 'good night'],
    ['yes', 'जी हाँ', 'jī hāṅ', 'yes (polite)'],
    ['no', 'जी नहीं', 'jī nahīṅ', 'no (polite)'],
    ['excuse-me', 'माफ़ कीजिए', 'māf kījie', 'excuse me, sorry'],
    ['no-problem', 'कोई बात नहीं', 'koī bāt nahīṅ', 'no problem'],
    ['your-name', 'आपका नाम क्या है?', 'āpkā nām kyā hai?', 'what is your name?'],
    ['my-name', 'मेरा नाम सारा है', 'merā nām Sārā hai', 'my name is Sara'],
    ['pleased', 'आपसे मिलकर खुशी हुई', 'āpse milkar khushī huī', 'pleased to meet you'],
    ['how-are-you', 'आप कैसे हैं?', 'āp kaise haiṅ?', 'how are you?', 'To a woman: āp kaisī haiṅ? (आप कैसी हैं?)'],
    ['i-am-fine', 'मैं ठीक हूँ', 'maiṅ ṭhīk hūṅ', 'I am fine'],
    ['and-you', 'और आप?', 'aur āp?', 'and you?'],
    ['meet-again', 'फिर मिलेंगे', 'phir mileṅge', 'we will meet again', 'A friendly, everyday way to say goodbye.'],
  ]),
  ...toItems('phrase', 'sentences', [
    ['this-brother', 'यह मेरा भाई है', 'yah merā bhāī hai', 'this is my brother', 'In speech, yah sounds like “ye”.'],
    ['this-sister', 'यह मेरी बहन है', 'yah merī bahan hai', 'this is my sister', '“My” is merī before a feminine word.'],
    ['this-friend', 'यह मेरा दोस्त है', 'yah merā dost hai', 'this is my friend'],
    ['have-brother', 'मेरा एक भाई है', 'merā ek bhāī hai', 'I have one brother'],
    ['love-family', 'मैं अपने परिवार से प्यार करता हूँ', 'maiṅ apne parivār se pyār kartā hūṅ', 'I love my family', 'A woman says kartī (करती).'],
    ['want-water', 'मुझे पानी चाहिए', 'mujhe pānī chāhie', 'I want water'],
    ['want-tea', 'मुझे चाय चाहिए', 'mujhe chāy chāhie', 'I want tea'],
    ['hungry', 'मुझे भूख लगी है', 'mujhe bhūkh lagī hai', 'I am hungry'],
    ['delicious', 'खाना बहुत स्वादिष्ट है', 'khānā bahut svādiṣṭ hai', 'the food is very tasty'],
    ['the-bill', 'बिल ले आइए', 'bil le āie', 'please bring the bill'],
    ['where-market', 'बाज़ार कहाँ है?', 'bāzār kahāṅ hai?', 'where is the market?'],
    ['where-hotel', 'होटल कहाँ है?', 'hoṭal kahāṅ hai?', 'where is the hotel?'],
    ['go-school', 'मैं स्कूल जाता हूँ', 'maiṅ skūl jātā hūṅ', 'I go to school', 'A woman says jātī (जाती).'],
    ['how-much', 'यह कितने का है?', 'yah kitne kā hai?', 'how much is this?'],
    ['dont-understand', 'मुझे समझ नहीं आया', 'mujhe samajh nahīṅ āyā', 'I did not understand'],
    ['speak-english', 'क्या आप अंग्रेज़ी बोलते हैं?', 'kyā āp aṅgrezī bolte haiṅ?', 'do you speak English?', 'To a woman: boltī haiṅ (बोलती हैं).'],
  ]),
]

const vowelIds = withPrefix('vowel')
const letterIds = withPrefix('letter')
const signIds = withPrefix('sign')
const numeralIds = withPrefix('numeral')

const hindi: Course = {
  code: 'hi',
  name: 'Hindi',
  nativeName: 'हिन्दी',
  dir: 'ltr',
  speechLocale: 'hi-IN',
  // Hindi spelling has no optional marks.
  plain: (text) => text,
  items: byId([...vowels, ...consonants, ...signs, ...conjuncts, ...numerals, ...words, ...phrases]),
  scriptGuide: {
    navLabel: 'Alphabet',
    title: 'The Hindi alphabet',
    description: 'Hindi is written in Devanagari, left to right, with letters hanging from a line. Pick one to hear it and trace it.',
    sections: [
      { title: 'Vowels', itemIds: vowels.map((i) => i.id) },
      { title: 'Consonants', itemIds: consonants.map((i) => i.id) },
      { title: 'Vowel signs', itemIds: signs.map((i) => i.id) },
      { title: 'Joined letters', itemIds: conjuncts.map((i) => i.id) },
      { title: 'Numerals', itemIds: numerals.map((i) => i.id) },
    ],
  },
  units: [
    {
      id: 'vowels',
      title: 'Vowels',
      nativeTitle: 'स्वर',
      description: 'Eleven vowels, mostly in short and long pairs.',
      tile: 'teal',
      lessons: [
        { id: 'vowels-1', title: 'a and i', itemIds: vowelIds('a', 'aa', 'i', 'ii') },
        { id: 'vowels-2', title: 'u and ri', itemIds: vowelIds('u', 'uu', 'ri') },
        { id: 'vowels-3', title: 'e and o', itemIds: vowelIds('e', 'ai', 'o', 'au') },
      ],
    },
    {
      id: 'consonants-1',
      title: 'First consonants',
      nativeTitle: 'व्यंजन',
      description: 'Four rows, ordered from the back of the mouth to the teeth.',
      tile: 'lapis',
      lessons: [
        { id: 'letters-1', title: 'The ka row', itemIds: letterIds('ka', 'kha', 'ga', 'gha', 'nga') },
        { id: 'letters-2', title: 'The cha row', itemIds: letterIds('cha', 'chha', 'ja', 'jha', 'nya') },
        { id: 'letters-3', title: 'Curled tongue: ṭa', itemIds: letterIds('tta', 'ttha', 'dda', 'ddha', 'nna') },
        { id: 'letters-4', title: 'Tongue on teeth: ta', itemIds: letterIds('ta', 'tha', 'da', 'dha', 'na') },
      ],
    },
    {
      id: 'consonants-2',
      title: 'More consonants',
      nativeTitle: 'और व्यंजन',
      description: 'The rest of the consonants, and the ones with a dot.',
      tile: 'pomegranate',
      lessons: [
        { id: 'letters-5', title: 'The pa row', itemIds: letterIds('pa', 'pha', 'ba', 'bha', 'ma') },
        { id: 'letters-6', title: 'From ya to va', itemIds: letterIds('ya', 'ra', 'la', 'va') },
        { id: 'letters-7', title: 'From sha to ha', itemIds: letterIds('sha', 'ssa', 'sa', 'ha') },
        { id: 'letters-8', title: 'Letters with a dot', itemIds: letterIds('rra', 'rrha', 'za', 'fa') },
      ],
    },
    {
      id: 'signs',
      title: 'Build syllables',
      nativeTitle: 'मात्राएँ',
      description: 'Add vowel signs to letters, then join letters together.',
      tile: 'saffron',
      lessons: [
        { id: 'signs-1', title: 'Signs for a, i and u', itemIds: signIds('aa', 'i', 'ii', 'u', 'uu') },
        { id: 'signs-2', title: 'Signs for e, o and n', itemIds: signIds('e', 'ai', 'o', 'au', 'n') },
        { id: 'joined-1', title: 'Joined letters', itemIds: conjuncts.map((i) => i.id) },
      ],
    },
    {
      id: 'greetings',
      title: 'Greetings',
      nativeTitle: 'अभिवादन',
      description: 'Say hello, be polite and introduce yourself.',
      tile: 'teal',
      lessons: [
        { id: 'greetings-1', title: 'Say hello', itemIds: ['namaste', 'namaskar', 'welcome', 'good-morning', 'good-evening', 'good-night'] },
        { id: 'greetings-2', title: 'Be polite', itemIds: ['thanks', 'please', 'yes', 'no', 'excuse-me', 'no-problem'] },
        { id: 'greetings-3', title: 'Introduce yourself', itemIds: ['main', 'aap', 'naam', 'your-name', 'my-name', 'pleased'] },
        { id: 'greetings-4', title: 'How are you?', itemIds: ['how-are-you', 'i-am-fine', 'and-you', 'goodbye', 'meet-again'] },
      ],
    },
    {
      id: 'numbers',
      title: 'Numbers',
      nativeTitle: 'गिनती',
      description: 'Count to ten and read Hindi numerals.',
      tile: 'pomegranate',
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
      nativeTitle: 'परिवार',
      description: 'Talk about the people around you.',
      tile: 'lapis',
      lessons: [
        { id: 'family-1', title: 'Close family', itemIds: ['father', 'mother', 'brother', 'sister', 'son', 'daughter'] },
        { id: 'family-2', title: 'People', itemIds: ['man', 'woman', 'boy', 'girl', 'friend', 'family'] },
        { id: 'family-3', title: 'This is my brother', itemIds: ['this-brother', 'this-sister', 'this-friend', 'have-brother', 'love-family'] },
      ],
    },
    {
      id: 'food',
      title: 'Food and drink',
      nativeTitle: 'खाना-पीना',
      description: 'Ask for tea, say you are hungry and praise the cook.',
      tile: 'saffron',
      lessons: [
        { id: 'food-1', title: 'On the table', itemIds: ['water', 'bread', 'milk', 'tea', 'rice', 'sugar'] },
        { id: 'food-2', title: 'At the market', itemIds: ['vegetables', 'fish', 'lentils', 'apple', 'mango', 'salt'] },
        { id: 'food-3', title: 'Order a meal', itemIds: ['want-water', 'want-tea', 'hungry', 'delicious', 'the-bill'] },
      ],
    },
    {
      id: 'town',
      title: 'Around town',
      nativeTitle: 'शहर में',
      description: 'Find places, get around and ask for help.',
      tile: 'teal',
      lessons: [
        { id: 'town-1', title: 'Places', itemIds: ['house', 'school', 'market', 'hospital', 'temple', 'shop'] },
        { id: 'town-2', title: 'Getting around', itemIds: ['car', 'bus', 'train', 'hotel', 'road', 'city'] },
        { id: 'town-3', title: 'Ask the way', itemIds: ['where-market', 'where-hotel', 'go-school', 'how-much', 'dont-understand', 'speak-english'] },
      ],
    },
  ],
}

export default hindi
