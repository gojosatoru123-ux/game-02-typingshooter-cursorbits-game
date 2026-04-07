export const WORD_POOLS = {
  easy: [
    "cat", "dog", "sun", "run", "fly", "hop", "sit", "cap", "box", "cup",
    "hat", "bat", "mat", "fan", "can", "man", "pan", "van", "map", "lap",
    "tip", "dip", "zip", "sip", "hip", "nip", "rip", "lip", "bit", "kit",
    "wit", "fit", "hit", "sit", "pit", "lit", "fix", "mix", "six", "wax",
  ],
  medium: [
    "apple", "brave", "cloud", "dance", "earth", "flame", "grace", "heart",
    "ivory", "jewel", "karma", "light", "magic", "night", "ocean", "pixel",
    "quest", "river", "storm", "tiger", "ultra", "vivid", "water", "xenon",
    "yacht", "zebra", "amber", "blink", "crisp", "drift", "eagle", "frost",
    "glide", "honey", "ideal", "jolly", "kneel", "lunar", "maple", "noble",
    "orbit", "pearl", "quiet", "rally", "shade", "tempo", "unity", "vivid",
  ],
  hard: [
    "abandon", "beneath", "capture", "defense", "elegant", "fantasy",
    "glimmer", "horizon", "imagine", "journey", "kitchen", "lantern",
    "machine", "network", "organic", "phantom", "quantum", "rainbow",
    "stellar", "thunder", "uniform", "vibrant", "warrior", "expanse",
    "dynamic", "crystals", "breathe", "cascade", "emerald", "fortune",
    "granite", "harvest", "intense", "justice", "kinetic", "luscious",
  ],
  expert: [
    "absolute", "boundary", "catalyst", "diameter", "ethereal", "fragment",
    "gleaming", "harmonic", "infinite", "junction", "kaleidoscope", "labyrinth",
    "majestic", "nebulous", "optimize", "parallel", "resonate", "symphony",
    "twilight", "ultimate", "velocity", "wanderer", "yearning", "zephyr",
    "ambiance", "blazing", "celestial", "dazzling", "eloquent", "fledgling",
  ],
};

export function getWordsForLevel(level: number): string[] {
  if (level <= 2) return WORD_POOLS.easy;
  if (level <= 5) return [...WORD_POOLS.easy, ...WORD_POOLS.medium];
  if (level <= 9) return [...WORD_POOLS.medium, ...WORD_POOLS.hard];
  return [...WORD_POOLS.hard, ...WORD_POOLS.expert];
}

export function pickRandomWord(pool: string[]): string {
  return pool[Math.floor(Math.random() * pool.length)];
}
