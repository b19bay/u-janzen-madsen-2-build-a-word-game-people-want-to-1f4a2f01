// words.js — LETTERFALL's word list and word rules.
//
// A fixed, hand-checked list of common English words (3–7 letters). No
// proper nouns, no plurals of convenience: every entry is a word a person
// would actually type. The list is the game's only vocabulary: a submitted
// word scores only when it is on this list AND its letters are all on
// screen, so the list is also the referee.

import { LETTER_VALUES } from './letters.js';

/** The game's vocabulary, upper-case, sorted, de-duplicated. */
export const WORDS = [
  'ABLE', 'ABOUT', 'ACE', 'ACT', 'ADD', 'AGE', 'AGO', 'AID', 'AIM', 'AIR',
  'ALE', 'ALL', 'ALSO', 'AND', 'ANT', 'APE', 'APT', 'ARC', 'ARE', 'ARM',
  'ARMY', 'ART', 'ASH', 'ASK', 'AWAY', 'BABY', 'BACK', 'BAD', 'BAG', 'BALL',
  'BAND', 'BANK', 'BAR', 'BARE', 'BARK', 'BARN', 'BASE', 'BAT', 'BATH', 'BAY',
  'BEAM', 'BEAN', 'BEAR', 'BEAT', 'BED', 'BEE', 'BEEN', 'BEER', 'BEG', 'BELL',
  'BELT', 'BEND', 'BENT', 'BEST', 'BET', 'BID', 'BIG', 'BIKE', 'BILL', 'BIN',
  'BIRD', 'BIT', 'BITE', 'BLOW', 'BLUE', 'BOAT', 'BODY', 'BOIL', 'BOLD',
  'BOLT', 'BOMB', 'BOND', 'BONE', 'BOOK', 'BOOM', 'BOOT', 'BORE', 'BORN',
  'BOSS', 'BOTH', 'BOWL', 'BOX', 'BOY', 'BRAIN', 'BUD', 'BULK', 'BULL', 'BUMP', 'BURN',
  'BURY', 'BUSH', 'BUSY', 'BUT', 'BUY', 'CAB', 'CAKE', 'CALM', 'CAME', 'CAMP',
  'CAN', 'CANE', 'CAP', 'CAPE', 'CAR', 'CARD', 'CARE', 'CART', 'CASE', 'CASH',
  'CAST', 'CAT', 'CAVE', 'CELL', 'CHIP', 'CITY', 'CLEAR', 'CLOCK', 'CLUB', 'COAT', 'COD', 'COG',
  'COIN', 'COLD', 'COME', 'CON', 'COOK', 'COOL', 'COP', 'COPE', 'COPY', 'CORD',
  'CORE', 'CORN', 'COST', 'COW', 'CRY', 'CUP', 'CURE', 'CUT', 'DAB', 'DAD',
  'DAM', 'DAMP', 'DARE', 'DARK', 'DATE', 'DAWN', 'DAY', 'DEAL', 'DEAR', 'DEBT',
  'DEEP', 'DEER', 'DEN', 'DESK', 'DEW', 'DID', 'DIE', 'DIG', 'DIM', 'DIN',
  'DIP', 'DIRT', 'DOG', 'DOLL', 'DOOR', 'DOT', 'DOWN', 'DRAW', 'DREAM', 'DRESS',
  'DRY', 'DUE', 'DUG', 'DULL', 'DUST', 'EAR', 'EARN', 'EAST', 'EASY', 'EAT',
  'EDGE', 'EEL', 'EGG', 'EGO', 'ELF', 'ELK', 'ELM', 'END', 'ERA', 'EVE',
  'EVEN', 'EVER', 'EYE', 'FACE', 'FACT', 'FAIL', 'FAIR', 'FALL', 'FAN', 'FAR',
  'FARM', 'FAST', 'FAT', 'FEAR', 'FEE', 'FEED', 'FEEL', 'FEW', 'FIG', 'FILL',
  'FILM', 'FIN', 'FIND', 'FINE', 'FIR', 'FIRE', 'FIRM', 'FISH', 'FIT', 'FIX',
  'FLAG', 'FLAT', 'FLEW', 'FLOW', 'FLU', 'FLY', 'FOG', 'FOLD', 'FOLK', 'FOND',
  'FOOD', 'FOOL', 'FOOT', 'FOR', 'FORD', 'FORK', 'FORM', 'FORT', 'FOX', 'FREE',
  'FROG', 'FROM', 'FUEL', 'FULL', 'FUN', 'GAME', 'GAP', 'GAS', 'GATE', 'GAVE', 'GEM',
  'GET', 'GIFT', 'GIG', 'GIN', 'GIRL', 'GIVE', 'GLAD', 'GLOW', 'GOAT', 'GOLD',
  'GOLF', 'GONE', 'GOOD', 'GOT', 'GOWN', 'GRAB', 'GRAM', 'GRAY', 'GREAT',
  'GREEN', 'GREW', 'GRID', 'GRIN', 'GRIP', 'GROW', 'GUM', 'GUN', 'GUT', 'GUY',
  'HABIT', 'HAIR', 'HALF', 'HALL', 'HAND', 'HANG', 'HARD', 'HARM', 'HAT',
  'HATE', 'HAVE', 'HAY', 'HEAD', 'HEAL', 'HEAR', 'HEAT', 'HELD', 'HELL',
  'HELP', 'HEN', 'HER', 'HERE', 'HERO', 'HEY', 'HID', 'HIDE', 'HIGH', 'HILL',
  'HIM', 'HINT', 'HIP', 'HIS', 'HIT', 'HOG', 'HOLD', 'HOLE', 'HOLY', 'HOME',
  'HOPE', 'HORN', 'HOST', 'HOT', 'HOW', 'HUB', 'HUE', 'HUG', 'HUGE', 'HUM',
  'HUNT', 'HURT', 'HUT', 'ICE', 'ICON', 'IDEA', 'ILL', 'INCH', 'INK', 'INN',
  'INTO', 'ION', 'IRON', 'JAM', 'JAR', 'JAW', 'JAZZ', 'JET', 'JOB', 'JOIN',
  'JOY', 'JUG', 'JUMP', 'JUNE', 'JURY', 'JUST', 'JUT', 'KEEN', 'KEEP', 'KEG',
  'KEN', 'KEPT', 'KEY', 'KID', 'KILL', 'KIN', 'KIND', 'KING', 'KISS', 'KIT',
  'KITE', 'KNEE', 'KNEW', 'KNIT', 'LAB', 'LAD', 'LADY', 'LAG', 'LAKE', 'LAMP',
  'LAND', 'LANE', 'LAP', 'LATE', 'LAW', 'LAY', 'LAZY', 'LEAD', 'LEAF', 'LEAK',
  'LEAN', 'LEAP', 'LED', 'LEG', 'LEND', 'LENT', 'LESS', 'LET', 'LETTER', 'LID', 'LIE',
  'LIFE', 'LIFT', 'LIGHT', 'LIKE', 'LIME', 'LINE', 'LINK', 'LION', 'LIP',
  'LIST', 'LIT', 'LIVE', 'LOAD', 'LOAN', 'LOCK', 'LOG', 'LONE', 'LONG', 'LOOK',
  'LOOP', 'LOOSE', 'LORD', 'LOSE', 'LOSS', 'LOT', 'LOUD', 'LOVE', 'LOW', 'LUCK',
  'MAD', 'MADE', 'MAIL', 'MAIN', 'MAKE', 'MALE', 'MALL', 'MAN', 'MANY', 'MAP',
  'MARCH', 'MARK', 'MASS', 'MAST', 'MAT', 'MATE', 'MATH', 'MAY', 'MEAL', 'MEAN',
  'MEAT', 'MEET', 'MELT', 'MEN', 'MEND', 'MENU', 'MERE', 'MESS', 'MET', 'MICE',
  'MID', 'MILD', 'MILE', 'MILK', 'MILL', 'MIND', 'MINE', 'MINT', 'MISS', 'MIX',
  'MODE', 'MOM', 'MONK', 'MOON', 'MOP', 'MORE', 'MOST', 'MOTH', 'MOVE', 'MUCH',
  'MUD', 'MUG', 'MULE', 'MUSIC', 'MUST', 'NAP', 'NAVE', 'NEAR', 'NEAT', 'NECK',
  'NEED', 'NEST', 'NET', 'NEW', 'NEWS', 'NEXT', 'NICE', 'NIL', 'NINE', 'NOD',
  'NONE', 'NOON', 'NOR', 'NORM', 'NOSE', 'NOT', 'NOTE', 'NOW', 'NUT', 'OAK',
  'OAR', 'OAT', 'OATH', 'ODD', 'OFF', 'OIL', 'OLD', 'ONE', 'ONLY', 'ONTO',
  'OPEN', 'OPT', 'ORAL', 'ORB', 'OUR', 'OUT', 'OVEN', 'OVER', 'OWE', 'OWL',
  'OWN', 'PACE', 'PACK', 'PAD', 'PAGE', 'PAID', 'PAIN', 'PAIR', 'PAL', 'PALE',
  'PAN', 'PANE', 'PAR', 'PARK', 'PART', 'PASS', 'PAST', 'PAT', 'PATH', 'PAW',
  'PAY', 'PEA', 'PEAK', 'PEAR', 'PEAT', 'PEN', 'PER', 'PET', 'PICK', 'PIE',
  'PIECE', 'PIG', 'PILE', 'PIN', 'PINE', 'PINK', 'PIPE', 'PIT', 'PITY', 'PLAN',
  'PLAY', 'PLEA', 'PLOT', 'PLOW', 'PLY', 'POD', 'POEM', 'POET', 'POINT', 'POLE', 'POND',
  'POOL', 'POOR', 'POP', 'PORT', 'POSE', 'POST', 'POT', 'POUR', 'POWER', 'PRO',
  'PRY', 'PUB', 'PULL', 'PUMP', 'PUN', 'PURE', 'PUSH', 'PUT', 'QUIT', 'QUIZ', 'RACK',
  'RAG', 'RAGE', 'RAIN', 'RAISE', 'RAM', 'RAN', 'RANG', 'RANK', 'RAP', 'RARE',
  'RAT', 'RATE', 'RAW', 'RAY', 'READ', 'REAL', 'RED', 'REED', 'REEL', 'REIN',
  'RENT', 'REST', 'RIB', 'RICE', 'RICH', 'RID', 'RIDE', 'RIG', 'RIM', 'RING',
  'RIP', 'RIPE', 'RISE', 'RISK', 'RIVER', 'ROAD', 'ROAR', 'ROB', 'ROCK', 'ROD',
  'ROLE', 'ROLL', 'ROOF', 'ROOM', 'ROOT', 'ROPE', 'ROSE', 'ROT', 'ROUGH', 'ROUND', 'ROW',
  'RUB', 'RUDE', 'RUG', 'RULE', 'RUM', 'RUN', 'RUSH', 'RUST', 'RUT', 'SAD',
  'SAFE', 'SAG', 'SAID', 'SAIL', 'SALE', 'SALT', 'SAME', 'SAND', 'SANG', 'SAP',
  'SAT', 'SAW', 'SAY', 'SCALE', 'SCAN', 'SCAR', 'SCORE', 'SEA', 'SEAL', 'SEAM', 'SEAT',
  'SEE', 'SEED', 'SEEK', 'SEEM', 'SEEN', 'SELF', 'SELL', 'SEND', 'SENT', 'SET',
  'SEW', 'SHE', 'SHED', 'SHIP', 'SHOE', 'SHOP', 'SHORE', 'SHORT', 'SHOT',
  'SHOW', 'SHY', 'SICK', 'SIDE', 'SIGH', 'SIGN', 'SILK', 'SILL', 'SING',
  'SINK', 'SIR', 'SIT', 'SITE', 'SIX', 'SIZE', 'SKILL', 'SKIN', 'SKIP', 'SKY',
  'SLAB', 'SLAM', 'SLIP', 'SLOW', 'SMALL', 'SMART', 'SMELL', 'SMILE', 'SNOW',
  'SOAK', 'SOAP', 'SOCK', 'SOFT', 'SOIL', 'SOLD', 'SOLE', 'SOLO', 'SON', 'SONG',
  'SOON', 'SORE', 'SORT', 'SOUL', 'SOUP', 'SOUR', 'SPACE', 'SPARE', 'SPARK',
  'SPEAK', 'SPEED', 'SPELL', 'SPEND', 'SPILL', 'SPIN', 'SPOT', 'SPRAY', 'SPY',
  'STAB', 'STAG', 'STAIR', 'STAND', 'STAR', 'STARE', 'START', 'STATE', 'STAY',
  'STEAK', 'STEAL', 'STEAM', 'STEEL', 'STEEP', 'STEER', 'STEM', 'STEP', 'STICK',
  'STILL', 'STING', 'STOCK', 'STONE', 'STOOD', 'STOOL', 'STOP', 'STORE',
  'STORM', 'STORY', 'STOVE', 'STRAW', 'STRAY', 'STREAM', 'STREET', 'STRESS',
  'STRETCH', 'STRING', 'STRIP', 'STRONG', 'STUCK', 'STUDY', 'STUFF', 'STYLE',
  'SUGAR', 'SUIT', 'SUM', 'SUN', 'SUNG', 'SURE', 'SURF', 'SWAP', 'SWIM', 'TAIL',
  'TAKE', 'TALE', 'TALK', 'TALL', 'TANK', 'TAPE', 'TARGET', 'TASK', 'TASTE',
  'TAX', 'TEA', 'TEACH', 'TEAM', 'TEAR', 'TECH', 'TELL', 'TEND', 'TENT',
  'TERM', 'TEST', 'TEXT', 'THAN', 'THANK', 'THAT', 'THE', 'THEIR', 'THEM',
  'THEN', 'THERE', 'THESE', 'THEY', 'THICK', 'THIN', 'THING', 'THINK', 'THIRD',
  'THIS', 'THORN', 'THOSE', 'THOUGH', 'THOUGHT', 'THREAD', 'THREE', 'THREW',
  'THROW', 'TIDE', 'TIE', 'TIGER', 'TIGHT', 'TILE', 'TILL', 'TIME', 'TIMER', 'TIN', 'TIRE',
  'TITLE', 'TOAST', 'TODAY', 'TOE', 'TOIL', 'TOLD', 'TOLL', 'TONE',
  'TONGUE', 'TOO', 'TOOK', 'TOOL', 'TOOTH', 'TOP', 'TOTAL', 'TOUCH', 'TOUGH',
  'TOUR', 'TOW', 'TOWN', 'TOY', 'TRACE', 'TRACK', 'TRADE', 'TRAIL', 'TRAIN',
  'TRAIT', 'TRAP', 'TRAVEL', 'TRAY', 'TREAD', 'TREAT', 'TREE', 'TREND',
  'TRIAL', 'TRIBE', 'TRICK', 'TRIED', 'TRIM', 'TRIP', 'TROOP', 'TROUBLE',
  'TRUCK', 'TRUE', 'TRUNK', 'TRUST', 'TRUTH', 'TRY', 'TUBE', 'TUCK', 'TUNE',
  'TURN', 'TUTOR', 'TWICE', 'TWIN', 'TYPE', 'UGLY', 'UNCLE', 'UNDER', 'UNIT',
  'UNTIL', 'UPON', 'UPPER', 'USE', 'USED', 'USUAL', 'VAST', 'VERY', 'VIEW',
  'VINE', 'VISIT', 'VOICE', 'VOTE', 'WAGE', 'WAIT', 'WAKE', 'WALK', 'WALL',
  'WANT', 'WAR', 'WARM', 'WARN', 'WASH', 'WASTE', 'WATCH', 'WATER', 'WAVE',
  'WAY', 'WEAK', 'WEALTH', 'WEAR', 'WEB', 'WEEK', 'WEEP', 'WEIGH', 'WELL',
  'WENT', 'WERE', 'WEST', 'WET', 'WHAT', 'WHEEL', 'WHEN', 'WHERE', 'WHICH',
  'WHILE', 'WHIP', 'WHITE', 'WHO', 'WHOLE', 'WHOSE', 'WHY', 'WIDE', 'WIFE',
  'WILD', 'WILL', 'WIN', 'WIND', 'WINE', 'WING', 'WINNER', 'WINTER', 'WIRE',
  'WISE', 'WISH', 'WITH', 'WITHIN', 'WITHOUT', 'WOLF', 'WOMAN', 'WON', 'WONDER',
  'WOOD', 'WOOL', 'WORD', 'WORK', 'WORLD', 'WORN', 'WORRY', 'WORTH', 'WOULD',
  'WOUND', 'WRAP', 'WRIST', 'WRITE', 'WRONG', 'WROTE', 'YARD', 'YEAR', 'YELL',
  'YELLOW', 'YES', 'YET', 'YIELD', 'YOGA', 'YOUTH', 'ZERO', 'ZIP', 'ZONE',
  'ZOO',
];

export const WORD_SET = new Set(WORDS);

/** A word is playable when it is 3+ letters and on the list. */
export function isWord(text) {
  const word = text.toUpperCase();
  return word.length >= 3 && WORD_SET.has(word);
}

/**
 * The score of a word: the sum of its letter values, times its length.
 * Longer words and rarer letters pay much more than short common ones.
 */
export function scoreWord(word) {
  const upper = word.toUpperCase();
  let sum = 0;
  for (const ch of upper) sum += LETTER_VALUES[ch] ?? 0;
  return sum * upper.length;
}

/**
 * Can the word be spelled from the tiles on screen? Each tile is used at
 * most once. Returns the tile ids used, in word order, or null.
 */
export function canSpell(word, tiles) {
  const upper = word.toUpperCase();
  const free = tiles.filter((tile) => !tile.reserved);
  const used = [];
  const taken = new Set();
  for (const ch of upper) {
    const tile = free.find((t) => t.ch === ch && !taken.has(t.id));
    if (tile === undefined) return null;
    taken.add(tile.id);
    used.push(tile.id);
  }
  return used;
}

/**
 * The first word on the list, in list order, that the on-screen tiles can
 * spell. Used by the demo shots and the tests; the player never sees it.
 */
export function findSpellableWord(tiles) {
  for (const word of WORDS) {
    if (canSpell(word, tiles) !== null) return word;
  }
  return null;
}
