/**
 * Curated phrase library — real statements organized by character length.
 * A shuffle-queue system ensures no phrase repeats until the entire tier is exhausted.
 */

export const PHRASE_TIERS: Record<string, string[]> = {
  // Tier 1: 2-word phrases, ~6-10 chars
  starter: [
    "bright sky", "deep sea", "cold wind", "warm sun", "dark oak",
    "red fox", "blue jay", "green moss", "soft rain", "pale moon",
    "bold move", "clear air", "fast deer", "slow burn", "wild heart",
    "fresh start", "new path", "long road", "still lake", "tall pine",
    "black bear", "white snow", "gold rush", "swift bird", "sharp eye",
    "calm bay", "hot spring", "free spirit", "lone wolf", "open sky",
    "stone arch", "sand dune", "sea breeze", "dawn light", "dusk glow",
    "clay pot", "silk thread", "iron will", "oak bark", "maple leaf",
  ],

  // Tier 2: Short meaningful phrases, ~12-18 chars
  easy: [
    "keep it simple", "stay focused now", "trust the process",
    "think before you act", "one step at a time", "breathe and relax",
    "rise and shine", "face the challenge", "make it count",
    "do your best work", "push through the pain", "find your rhythm",
    "every moment counts", "small steps matter", "be kind always",
    "the sun will rise", "hold your ground", "seek the light",
    "calm your mind now", "move with purpose", "stand up tall",
    "open your eyes wide", "listen to learn", "ask good questions",
    "work with passion", "rest when tired", "dream without limits",
    "let go of fear", "embrace the unknown", "welcome new ideas",
    "eat good food daily", "drink more water", "sleep well tonight",
    "go for a walk", "read a good book", "write your thoughts down",
    "the night is quiet", "stars fill the sky", "birds sing at dawn",
  ],

  // Tier 3: Medium phrases with ideas, ~20-30 chars
  medium: [
    "practice makes perfect every time",
    "the early bird catches the worm",
    "a journey of a thousand miles begins with one step",
    "slow and steady wins the race always",
    "hard work always pays off in the end",
    "every expert was once a beginner",
    "consistency is the key to success",
    "never give up on your dreams",
    "focus on progress not perfection",
    "the best time to start is now",
    "you only fail if you stop trying",
    "great things take time and patience",
    "believe in yourself and your skills",
    "make today better than yesterday",
    "knowledge is power in any situation",
    "technology shapes the modern world",
    "the forest was deep and ancient",
    "she typed fast without looking down",
    "clouds drift slowly across the blue sky",
    "the river flows gently to the sea",
    "mountains stand firm against the storm",
    "light travels faster than sound does",
    "the code ran clean on the first try",
    "design with the user in mind always",
    "keep your code clean and readable",
    "data tells a story if you listen",
    "the ocean is vast and full of life",
    "a good night sleep changes everything",
    "water finds its way around obstacles",
    "plants grow toward the light always",
  ],

  // Tier 4: Longer meaningful sentences, ~35-50 chars
  hard: [
    "the quick brown fox jumps over the lazy dog",
    "all that glitters is not gold in this world",
    "you must be the change you wish to see",
    "to be or not to be that is the question",
    "a smooth sea never made a skillful sailor",
    "the secret of getting ahead is getting started",
    "it always seems impossible until it is done",
    "in the middle of every difficulty lies opportunity",
    "the mind is not a vessel to be filled but a fire to be kindled",
    "good code is its own best documentation always",
    "simplicity is the ultimate form of sophistication",
    "an investment in knowledge always pays the best interest",
    "the function of good software is to make complex things simple",
    "debugging is twice as hard as writing code in the first place",
    "any fool can write code that a computer can understand",
    "first solve the problem then write the code cleanly",
    "code is like humor when you have to explain it is bad",
    "the ocean was silent and the stars were bright above",
    "she walked through the forest and felt at peace finally",
    "the city lights flickered against the dark evening sky",
    "autumn leaves fell slowly in the cool october morning",
    "the scientist studied the pattern carefully for hours",
    "she wrote three lines of code and fixed the problem",
    "the meeting started early and everyone was prepared well",
    "technology evolves at a pace that challenges imagination",
    "the keyboard clicked softly in the quiet dark office",
    "every line of code you write is a line you must maintain",
    "the best programmers are those who love what they build",
    "software is never finished only abandoned by its makers",
    "the wind carried the scent of pine trees and damp earth",
  ],

  // Tier 5: Expert — longer and more complex, ~55-80 chars
  expert: [
    "the art of programming is the art of organizing complexity",
    "there are only two hard things in computer science naming and cache invalidation",
    "a clever person solves a problem but a wise one avoids it entirely",
    "the best way to predict the future is to invent it yourself",
    "computers are incredibly fast accurate and stupid while humans are slow inaccurate and brilliant",
    "measuring programming progress by lines of code is like measuring aircraft building progress by weight",
    "walking on water and developing software from a specification are easy if both are frozen",
    "the universe is under no obligation to make sense to you or anyone else",
    "in science there are no shortcuts to truth and no excuses for ignorance",
    "success is not final and failure is not fatal it is the courage to continue that counts",
    "the trouble with the world is that the stupid are so confident and the intelligent full of doubt",
    "to write good code you must first read mountains of code written by others before you",
    "any sufficiently advanced technology is indistinguishable from magic to the untrained eye",
    "the most important property of a program is whether it accomplishes the intention of its user",
    "documentation is like fresh air it seems unnecessary until you have been without it for too long",
    "the morning light filtered through the glass and landed softly on the open pages of her book",
    "he had spent three hours debugging only to discover the error was a misplaced semicolon all along",
    "the train moved slowly through the countryside and she watched the fields pass in golden silence",
    "somewhere between the chaos of ideas and the silence of execution lies the act of creation itself",
    "the best way to learn something deeply is to teach it clearly to someone who knows nothing about it",
  ],
};

// ── Shuffle-queue state (per session) ────────────────────────────────────────
const queues: Record<string, string[]> = {};
const used: Record<string, Set<string>> = {};

function getQueue(tier: string): string[] {
  if (!queues[tier] || queues[tier].length === 0) {
    // Shuffle a fresh copy of the pool
    const pool = [...(PHRASE_TIERS[tier] ?? PHRASE_TIERS.easy)];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    queues[tier] = pool;
    used[tier] = new Set();
  }
  return queues[tier];
}

export function pickPhrase(tier: string, activeWords: string[]): string {
  const queue = getQueue(tier);
  // Skip phrases currently on-screen
  const available = queue.filter(p => !activeWords.includes(p));
  if (available.length === 0) {
    // All phrases on screen (very unlikely) — just pick any not on screen
    const pool = PHRASE_TIERS[tier] ?? PHRASE_TIERS.easy;
    return pool.find(p => !activeWords.includes(p)) ?? pool[0];
  }
  // Take from front of queue
  const phrase = available[0];
  // Remove it from the queue
  const idx = queue.indexOf(phrase);
  if (idx !== -1) queue.splice(idx, 1);
  return phrase;
}

export function getTierForLevel(level: number): string {
  if (level <= 1) return "starter";
  if (level <= 3) return "easy";
  if (level <= 6) return "medium";
  if (level <= 10) return "hard";
  return "expert";
}

/** Reset all queues (call on new game start) */
export function resetPhraseQueues() {
  for (const key of Object.keys(queues)) {
    delete queues[key];
    delete used[key];
  }
}
