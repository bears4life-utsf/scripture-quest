export type AnswerClass =
  | 'person'
  | 'prophet'
  | 'king'
  | 'woman'
  | 'disciple'
  | 'location'
  | 'city'
  | 'country'
  | 'object'
  | 'animal'
  | 'event'
  | 'number'
  | 'time'
  | 'book'
  | 'action'
  | 'concept'
  | 'disaster'
  | 'affliction'
  | 'adjective'
  | 'verb'
  | 'unknown'

const POOLS: Record<Exclude<AnswerClass, 'unknown'>, string[]> = {
  person: [
    'Noah', 'Moses', 'Abraham', 'Jacob', 'Joseph', 'David', 'Samuel', 'Daniel', 'Jonah',
    'Peter', 'Paul', 'John', 'Nephi', 'Lehi', 'Alma', 'Ammon', 'Moroni', 'Mormon',
  ],
  prophet: [
    'Isaiah', 'Jeremiah', 'Ezekiel', 'Elijah', 'Elisha', 'Samuel', 'Nathan', 'Abinadi',
    'Alma', 'Nephi', 'Samuel the Lamanite', 'Moses', 'Jonah', 'Daniel',
  ],
  king: [
    'Saul', 'David', 'Solomon', 'Herod', 'Nebuchadnezzar', 'Pharaoh', 'Benjamin',
    'Mosiah', 'Limhi', 'Lamoni', 'Noah', 'Zedekiah',
  ],
  woman: [
    'Sarah', 'Rebekah', 'Rachel', 'Leah', 'Ruth', 'Esther', 'Mary', 'Martha',
    'Elisabeth', 'Deborah', 'Hannah', 'Sariah', 'Abish', 'Eve',
  ],
  disciple: [
    'Peter', 'Andrew', 'James', 'John', 'Philip', 'Thomas', 'Matthew', 'Judas',
    'Bartholomew', 'Simon',
  ],
  location: [
    'Jerusalem', 'Bethlehem', 'Nazareth', 'Egypt', 'Babylon', 'Jericho', 'Zarahemla',
    'Bountiful', 'Galilee', 'Jordan', 'Sinai', 'Cumorah', 'Samaria', 'Damascus',
  ],
  city: [
    'Jerusalem', 'Bethlehem', 'Nazareth', 'Jericho', 'Zarahemla', 'Babylon',
    'Nineveh', 'Damascus', 'Capernaum', 'Antioch',
  ],
  country: ['Egypt', 'Assyria', 'Babylon', 'Persia', 'Israel', 'Judah', 'Syria', 'Moab'],
  object: [
    'ark', 'plates', 'rod', 'sword', 'sling', 'staff', 'manna', 'oil', 'lamp',
    'crown', 'scroll', 'boat', 'stone', 'bread', 'cup',
  ],
  animal: ['lion', 'fish', 'dove', 'lamb', 'serpent', 'ox', 'horse', 'raven', 'whale', 'sheep'],
  event: [
    'the flood', 'the Exodus', 'the crucifixion', 'the resurrection', 'Pentecost',
    'the First Vision', 'the captivity', 'the passover',
  ],
  number: ['three', 'seven', 'ten', 'twelve', 'forty', 'seventy', 'two', 'five', 'eight'],
  time: ['day', 'night', 'morning', 'evening', 'year', 'sabbath', 'hour', 'week'],
  book: [
    'Genesis', 'Exodus', 'Psalms', 'Isaiah', 'Matthew', 'John', 'Acts', 'Alma',
    'Mosiah', 'Helaman', 'Moroni', 'Moses', 'Abraham',
  ],
  action: [
    'pray', 'repent', 'believe', 'follow', 'serve', 'obey', 'forgive', 'watch',
    'ask', 'knock', 'seek', 'preach', 'baptize', 'remember',
  ],
  concept: [
    'faith', 'hope', 'charity', 'love', 'joy', 'peace', 'grace', 'truth', 'wisdom',
    'mercy', 'justice', 'repentance', 'obedience', 'covenant', 'light', 'glory',
    'humility', 'patience', 'meekness', 'kindness',
  ],
  disaster: [
    'earthquakes', 'pestilences', 'famines', 'floods', 'storms', 'plagues',
    'destructions', 'whirlwinds',
  ],
  affliction: [
    'pestilences', 'calamities', 'tribulations', 'afflictions', 'sickness',
    'bondage', 'captivity', 'sorrow', 'pain', 'weakness',
  ],
  adjective: [
    'happy', 'blessed', 'holy', 'righteous', 'wicked', 'humble', 'faithful',
    'sincere', 'perfect', 'free', 'weak', 'strong', 'small', 'great', 'good',
    'just', 'merciful', 'pure',
  ],
  verb: [
    'commanded', 'believed', 'trusted', 'followed', 'served', 'obeyed', 'prayed',
    'repented', 'endured', 'remembered', 'taught', 'preached', 'baptized',
    'strengtheneth', 'honour', 'fight', 'learn', 'prove', 'doubt',
  ],
}

const WORD_CLASS = new Map<string, AnswerClass>()
for (const [answerClass, words] of Object.entries(POOLS) as Array<[Exclude<AnswerClass, 'unknown'>, string[]]>) {
  for (const word of words) {
    WORD_CLASS.set(word.toLowerCase(), answerClass)
  }
}

const EXTRA_CLASS: Record<string, AnswerClass> = {
  pestilences: 'disaster',
  earthquakes: 'disaster',
  calamities: 'affliction',
  tribulations: 'affliction',
  wars: 'event',
  famines: 'disaster',
  bloodshed: 'affliction',
  commandments: 'concept',
  kingdom: 'concept',
  service: 'concept',
  image: 'concept',
  rock: 'object',
  shepherd: 'person',
  beginning: 'time',
  armour: 'object',
  inspiration: 'concept',
  resurrection: 'event',
  counsellor: 'person',
  scarlet: 'adjective',
  mountain: 'location',
  eagles: 'animal',
  wounded: 'adjective',
  justly: 'action',
  tithes: 'concept',
  nations: 'location',
  tidings: 'concept',
  laden: 'adjective',
  world: 'location',
  way: 'concept',
  door: 'object',
  souls: 'concept',
  might: 'concept',
  mind: 'concept',
  anxiously: 'adjective',
  bound: 'adjective',
  weary: 'adjective',
  confidence: 'concept',
  translated: 'adjective',
  ghost: 'concept',
  beloved: 'adjective',
  parents: 'person',
  ball: 'object',
  learned: 'adjective',
  endure: 'verb',
  feast: 'verb',
  saint: 'person',
  mourn: 'verb',
  pains: 'affliction',
  experiment: 'concept',
  counsel: 'concept',
  happiness: 'concept',
  contention: 'concept',
  works: 'concept',
  manner: 'concept',
  charity: 'concept',
  courage: 'concept',
  house: 'object',
  heart: 'object',
  shadow: 'object',
  still: 'adjective',
  lamp: 'object',
  paths: 'object',
  gods: 'person',
  wife: 'woman',
  light: 'concept',
  faith: 'concept',
  joy: 'concept',
  love: 'concept',
  truth: 'concept',
  wisdom: 'concept',
  peace: 'concept',
  grace: 'concept',
  glory: 'concept',
  knock: 'verb',
  christ: 'person',
  king: 'person',
  god: 'person',
  savior: 'person',
  father: 'person',
  fear: 'concept',
  idols: 'object',
  kings: 'person',
  images: 'object',
  garden: 'location',
  shield: 'object',
  ending: 'time',
  fast: 'verb',
  flee: 'verb',
  wait: 'verb',
  servants: 'person',
  disciples: 'person',
  witnesses: 'person',
  darkness: 'concept',
  night: 'time',
  cup: 'object',
  repent: 'verb',
  good: 'adjective',
  right: 'adjective',
  small: 'adjective',
  free: 'adjective',
  trust: 'verb',
  believe: 'verb',
  watch: 'verb',
  learn: 'verb',
  honour: 'verb',
  fight: 'verb',
}

for (const [word, answerClass] of Object.entries(EXTRA_CLASS)) {
  WORD_CLASS.set(word, answerClass)
}

export const CURATED_FINISH_DISTRACTORS: Record<string, [string, string, string]> = {
  '1 Nephi 3:7': ['promised', 'forbidden', 'requested'],
  '1 Nephi 1:1': ['teachers', 'priests', 'rulers'],
  '1 Nephi 8:10': ['bitter', 'holy', 'white'],
  '1 Nephi 16:10': ['rod', 'sword', 'stone'],
  '2 Nephi 2:25': ['sorrow', 'peace', 'fear'],
  '2 Nephi 2:27': ['bound', 'lost', 'weak'],
  '2 Nephi 4:34': ['fear', 'doubt', 'hope'],
  '2 Nephi 9:29': ['rich', 'wise', 'proud'],
  '2 Nephi 25:23': ['works', 'faith', 'mercy'],
  '2 Nephi 25:26': ['Moses', 'Abraham', 'Isaiah'],
  '2 Nephi 31:20': ['believe', 'hope', 'serve'],
  '2 Nephi 32:3': ['hunger', 'search', 'ponder'],
  'Mosiah 2:17': ['bondage', 'honor', 'labor'],
  'Mosiah 2:41': ['cursed', 'holy', 'wise'],
  'Mosiah 3:19': ['prophet', 'servant', 'disciple'],
  'Mosiah 4:9': ['doubt', 'fear', 'hope'],
  'Mosiah 18:9': ['rejoice', 'comfort', 'pray'],
  'Alma 5:14': ['glory', 'countenance', 'likeness'],
  'Alma 7:11': ['sins', 'temptations', 'afflictions'],
  'Alma 32:21': ['hope', 'knowledge', 'sight'],
  'Alma 32:27': ['desire', 'prayer', 'hope'],
  'Alma 37:6': ['great', 'wise', 'holy'],
  'Alma 37:35': ['youth', 'heart', 'ways'],
  'Alma 37:37': ['prayer', 'wisdom', 'works'],
  'Alma 41:10': ['wickedness', 'righteousness', 'sorrow'],
  'Helaman 5:12': ['sand', 'truth', 'faith'],
  '3 Nephi 11:29': ['pride', 'anger', 'hatred'],
  '3 Nephi 12:16': ['lamp', 'candle', 'example'],
  '3 Nephi 13:33': ['riches', 'honor', 'glory'],
  '3 Nephi 18:15': ['pray', 'fast', 'serve'],
  '3 Nephi 27:27': ['servants', 'disciples', 'witnesses'],
  'Ether 12:6': ['hope', 'sight', 'knowledge'],
  'Ether 12:27': ['strong', 'humble', 'faithful'],
  'Moroni 7:45': ['faith', 'hope', 'love'],
  'Moroni 7:47': ['God', 'faith', 'hope'],
  'Moroni 10:4': ['humble', 'faithful', 'willing'],
  'Moroni 10:5': ['power', 'Spirit', 'light'],
  'Moroni 10:32': ['holy', 'pure', 'sanctified'],
  'Genesis 1:1': ['ending', 'morning', 'garden'],
  'Genesis 1:27': ['likeness', 'glory', 'form'],
  'Genesis 2:24': ['mother', 'father', 'house'],
  'Exodus 14:14': ['pray', 'flee', 'wait'],
  'Exodus 20:3': ['idols', 'kings', 'images'],
  'Exodus 20:12': ['love', 'obey', 'serve'],
  'Joshua 1:9': ['faith', 'wisdom', 'strength'],
  'Joshua 24:15': ['people', 'land', 'heart'],
  '1 Samuel 16:7': ['face', 'strength', 'stature'],
  'Psalms 23:1': ['king', 'father', 'master'],
  'Psalms 23:4': ['valley', 'darkness', 'night'],
  'Psalms 27:1': ['rock', 'shield', 'strength'],
  'Psalms 46:10': ['quiet', 'strong', 'wise'],
  'Psalms 119:105': ['light', 'guide', 'path'],
  'Proverbs 3:5': ['lean', 'hope', 'wait'],
  'Proverbs 3:6': ['ways', 'steps', 'heart'],
  'Isaiah 1:18': ['crimson', 'purple', 'white'],
  'Isaiah 2:3': ['house', 'temple', 'city'],
  'Isaiah 9:6': ['Prince', 'Messiah', 'Savior'],
  'Isaiah 40:31': ['doves', 'lions', 'horses'],
  'Isaiah 53:5': ['bruised', 'smitten', 'pierced'],
  'Jeremiah 29:11': ['hope', 'good', 'peace'],
  'Micah 6:8': ['mercy', 'humbly', 'kindly'],
  'Malachi 3:10': ['offerings', 'gifts', 'firstfruits'],
  'Matthew 5:14': ['salt', 'city', 'lamp'],
  'Matthew 5:16': ['faith', 'words', 'prayers'],
  'Matthew 6:33': ['riches', 'glory', 'honor'],
  'Matthew 7:7': ['seek', 'ask', 'find'],
  'Matthew 11:28': ['weary', 'heavy', 'burdened'],
  'Matthew 16:16': ['prophet', 'Messiah', 'King'],
  'Matthew 22:37': ['soul', 'mind', 'strength'],
  'Matthew 28:19': ['people', 'cities', 'lands'],
  'Luke 2:10': ['news', 'joy', 'peace'],
  'John 3:16': ['earth', 'people', 'church'],
  'John 8:32': ['light', 'way', 'word'],
  'John 11:25': ['life', 'light', 'truth'],
  'John 13:34': ['serve', 'forgive', 'bless'],
  'John 14:6': ['truth', 'life', 'light'],
  'John 14:15': ['words', 'teachings', 'statutes'],
  'Acts 2:38': ['Believe', 'Pray', 'Watch'],
  'Romans 8:28': ['evil', 'peace', 'joy'],
  '1 Corinthians 13:13': ['faith', 'hope', 'love'],
  'Galatians 5:22': ['joy', 'peace', 'faith'],
  'Ephesians 6:11': ['shield', 'sword', 'helmet'],
  'Philippians 4:13': ['keepeth', 'guideth', 'saveth'],
  '2 Timothy 3:16': ['revelation', 'authority', 'wisdom'],
  'Hebrews 11:1': ['hope', 'sight', 'works'],
  'James 1:5': ['faith', 'riches', 'honor'],
  '1 John 4:8': ['light', 'truth', 'spirit'],
  'Revelation 3:20': ['gate', 'window', 'house'],
  'D&C 1:38': ['prophets', 'angels', 'apostles'],
  'D&C 4:2': ['heart', 'mind', 'strength'],
  'D&C 6:36': ['fear', 'tremble', 'waver'],
  'D&C 8:2': ['heart', 'soul', 'spirit'],
  'D&C 18:10': ['people', 'children', 'nations'],
  'D&C 19:23': ['come', 'pray', 'serve'],
  'D&C 58:27': ['diligently', 'humbly', 'faithfully'],
  'D&C 64:33': ['great', 'wise', 'holy'],
  'D&C 82:10': ['willing', 'ready', 'pledged'],
  'D&C 84:88': ['left', 'side', 'hand'],
  'D&C 88:118': ['study', 'prayer', 'faith'],
  'D&C 89:18': ['faint', 'hungry', 'sick'],
  'D&C 121:45': ['virtue', 'charity', 'love'],
  'Moses 1:39': ['work', 'power', 'will'],
  'Abraham 3:25': ['try', 'bless', 'teach'],
  'Joseph Smith—History 1:17': ['chosen', 'holy', 'righteous'],
  'Articles of Faith 1:1': ['Son', 'Father', 'Spirit'],
  'Articles of Faith 1:8': ['inspired', 'preserved', 'revealed'],
  'Alma 45:11': ['earthquakes', 'calamities', 'tribulations'],
}

function hashNumber(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function classifyAnswer(value: string): AnswerClass {
  const key = value.trim().toLowerCase()
  if (WORD_CLASS.has(key)) return WORD_CLASS.get(key)!
  if (/^\d+$/.test(key) || POOLS.number.includes(key)) return 'number'
  if (key.endsWith('s') && WORD_CLASS.has(key.slice(0, -1))) return WORD_CLASS.get(key.slice(0, -1))!
  if (/^[A-Z]/.test(value) && value.split(' ').length <= 3 && !value.includes(' ')) {
    if (POOLS.person.some((item) => item.toLowerCase() === key)) return 'person'
  }
  if (key.length > 5 && (key.endsWith('ed') || key.endsWith('eth') || key.endsWith('ing'))) return 'verb'
  if (key.endsWith('ly')) return 'adjective'
  if (key.endsWith('ness') || key.endsWith('tion') || key.endsWith('ity')) return 'concept'
  return 'unknown'
}

function isPlural(value: string): boolean {
  const key = value.toLowerCase()
  return key.endsWith('s') && !key.endsWith('ss') && !key.endsWith('us') && key.length > 3
}

function matchShape(correct: string, candidate: string): string {
  if (correct === correct.toUpperCase() && correct.length > 1) return candidate.toUpperCase()
  if (correct[0] === correct[0]?.toUpperCase()) {
    return candidate[0].toUpperCase() + candidate.slice(1)
  }
  return candidate[0].toLowerCase() + candidate.slice(1)
}

function sameGrammar(correct: string, candidate: string): boolean {
  if (isPlural(correct) !== isPlural(candidate) && classifyAnswer(correct) !== 'person') {
    return false
  }
  const correctClass = classifyAnswer(correct)
  const candidateClass = classifyAnswer(candidate)
  if (correctClass !== 'unknown' && candidateClass !== 'unknown' && correctClass !== candidateClass) {
    const compatible: Array<[AnswerClass, AnswerClass]> = [
      ['disaster', 'affliction'],
      ['affliction', 'disaster'],
      ['person', 'prophet'],
      ['person', 'king'],
      ['person', 'woman'],
      ['person', 'disciple'],
      ['prophet', 'person'],
      ['king', 'person'],
      ['woman', 'person'],
      ['disciple', 'person'],
      ['location', 'city'],
      ['location', 'country'],
      ['city', 'location'],
      ['country', 'location'],
      ['adjective', 'verb'],
      ['verb', 'adjective'],
    ]
    if (!compatible.some(([a, b]) => a === correctClass && b === candidateClass) && correctClass !== candidateClass) {
      return false
    }
  }
  return true
}

function poolFor(answerClass: AnswerClass): string[] {
  if (answerClass === 'unknown') return []
  if (answerClass === 'prophet' || answerClass === 'king' || answerClass === 'woman' || answerClass === 'disciple') {
    return [...POOLS[answerClass], ...POOLS.person]
  }
  if (answerClass === 'city' || answerClass === 'country') {
    return [...POOLS[answerClass], ...POOLS.location]
  }
  if (answerClass === 'disaster') return [...POOLS.disaster, ...POOLS.affliction]
  if (answerClass === 'affliction') return [...POOLS.affliction, ...POOLS.disaster]
  return POOLS[answerClass]
}

export function chooseFinishDistractors(
  correct: string,
  verseText: string,
  seed: string,
  curated?: [string, string, string],
): [string, string, string] | null {
  const used = new Set([correct.toLowerCase()])
  const verseLower = verseText.toLowerCase()
  const chosen: string[] = []

  const consider = (raw: string) => {
    const shaped = matchShape(correct, raw)
    const key = shaped.toLowerCase()
    if (!key || used.has(key)) return
    if (verseLower.includes(key)) return
    if (!sameGrammar(correct, shaped) && !curated) return
    used.add(key)
    chosen.push(shaped)
  }

  if (curated) {
    for (const item of curated) consider(item)
  }

  if (chosen.length < 3) {
    const answerClass = classifyAnswer(correct)
    const pool = poolFor(answerClass)
    let cursor = hashNumber(seed)
    const candidates = [...pool]
    while (chosen.length < 3 && candidates.length > 0) {
      cursor = (cursor * 1664525 + 1013904223) >>> 0
      const index = cursor % candidates.length
      const [word] = candidates.splice(index, 1)
      if (word) consider(word)
    }
  }

  if (chosen.length < 3) return null
  return [chosen[0], chosen[1], chosen[2]]
}

export function answersLookCompatible(correct: string, incorrect: string[]): boolean {
  if (incorrect.length !== 3) return false
  const correctClass = classifyAnswer(correct)
  if (correctClass === 'unknown') {
    return incorrect.every((item) => classifyAnswer(item) === 'unknown' || sameGrammar(correct, item))
  }
  return incorrect.every((item) => sameGrammar(correct, item) || classifyAnswer(item) === correctClass)
}

export function excerptAroundBlank(text: string, blank: string, maxLength = 160): string {
  const pattern = new RegExp(`\\b${blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
  const blanked = text.replace(pattern, '______')
  if (blanked.length <= maxLength) return blanked
  const index = blanked.indexOf('______')
  if (index < 0) return blanked.slice(0, maxLength)
  let start = Math.max(0, index - 56)
  let end = Math.min(blanked.length, index + 6 + 72)
  if (start > 0) {
    const space = blanked.indexOf(' ', start)
    if (space >= 0 && space < index) start = space + 1
  }
  if (end < blanked.length) {
    const space = blanked.lastIndexOf(' ', end)
    if (space > index + 6) end = space
  }
  const slice = blanked.slice(start, end).trim()
  return `${start > 0 ? '…' : ''}${slice}${end < blanked.length ? '…' : ''}`
}
