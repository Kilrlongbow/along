import type { ActivityType, CategoryId, Format, Level, Reason, TimeSlot } from "@/lib/types";

export const CATEGORIES: {
  id: CategoryId;
  label: string;
  short: string;
  tagline: string;
  examples: string;
  launch: boolean;
}[] = [
  {
    id: "move",
    label: "Move together",
    short: "Move",
    tagline: "Workout partners and encouragement",
    examples: "Running, gym, cycling, yoga, hiking, walking, team sports",
    launch: true,
  },
  {
    id: "focus",
    label: "Focus together",
    short: "Focus",
    tagline: "Shared sessions and accountability",
    examples: "Work, studying, reading, writing, learning, projects",
    launch: true,
  },
  {
    id: "life",
    label: "Do life together",
    short: "Life",
    tagline: "Someone alongside for the everyday",
    examples: "Cooking, cleaning, organising, errands, routines",
    launch: true,
  },
  {
    id: "explore",
    label: "Explore together",
    short: "Explore",
    tagline: "Beginner-friendly hobbies and groups",
    examples: "Art, music, crafts, photography, languages, new hobbies",
    launch: true,
  },
];

export const ACTIVITY_TYPES: ActivityType[] = [
  // Move
  { id: "running", label: "Running", category: "move", emoji: "🏃", unit: "km",
    goalSuggestions: ["Run 5 km at a comfortable pace", "Couch to 5K, week 1", "Easy 30-minute jog"],
    statusLines: ["is on km 2", "just hit a hill", "is warming up", "is on the last stretch"] },
  { id: "walking", label: "Walking", category: "move", emoji: "🚶", unit: "walks",
    goalSuggestions: ["Walk 30 minutes, 4 times this week", "10,000 steps today", "Lunchtime walk"],
    statusLines: ["is out the door", "found a nice park", "is on minute 15", "is heading home"] },
  { id: "gym", label: "Gym", category: "move", emoji: "🏋️", unit: "sessions",
    goalSuggestions: ["Full-body beginner workout", "Leg day, no skipping", "Three gym visits this week"],
    statusLines: ["is on set 2", "is resting", "just finished squats", "is stretching"] },
  { id: "cycling", label: "Cycling", category: "move", emoji: "🚴", unit: "km",
    goalSuggestions: ["Ride 20 km at an easy pace", "Commute by bike all week"],
    statusLines: ["is pedalling", "is at the halfway point", "is climbing"] },
  { id: "yoga", label: "Yoga & stretching", category: "move", emoji: "🧘", unit: "sessions",
    goalSuggestions: ["20 minutes of gentle yoga", "Stretch every morning this week"],
    statusLines: ["is in downward dog", "is breathing", "is on the mat"] },
  { id: "home-workout", label: "Home workout", category: "move", emoji: "💪", unit: "sessions",
    goalSuggestions: ["15-minute bodyweight circuit", "Daily push-ups"],
    statusLines: ["is on round 2", "is catching breath", "is doing planks"] },
  { id: "team-sports", label: "Team sports", category: "move", emoji: "⚽", unit: "games",
    goalSuggestions: ["Casual 5-a-side, all levels", "Learn to play padel"],
    statusLines: ["is on the pitch", "is warming up"] },
  // Focus
  { id: "study", label: "Studying", category: "focus", emoji: "📚", unit: "hours",
    goalSuggestions: ["Revise two chapters", "Finish the assignment draft", "Flashcards for 50 minutes"],
    statusLines: ["is deep in notes", "is on a break", "finished a chapter", "is writing"] },
  { id: "work", label: "Work & projects", category: "focus", emoji: "💻", unit: "hours",
    goalSuggestions: ["Clear my inbox", "Ship one small feature", "Write the project plan"],
    statusLines: ["is focused", "is in the zone", "just ticked something off"] },
  { id: "reading", label: "Reading", category: "focus", emoji: "📖", unit: "pages",
    goalSuggestions: ["Read 30 pages", "Finish my book this month"],
    statusLines: ["is on page 40", "is reading", "just finished a chapter"] },
  { id: "writing", label: "Writing", category: "focus", emoji: "✍️", unit: "words",
    goalSuggestions: ["Write 500 words", "Journal for 15 minutes"],
    statusLines: ["is typing", "is editing", "hit 300 words"] },
  { id: "language", label: "Language learning", category: "focus", emoji: "🗣️", unit: "lessons",
    goalSuggestions: ["One Dutch lesson a day", "Practise speaking for 20 minutes"],
    statusLines: ["is practising verbs", "is listening"] },
  // Life
  { id: "cleaning", label: "Cleaning", category: "life", emoji: "🧹", unit: "rooms",
    goalSuggestions: ["Tidy the kitchen", "15-minute reset", "Deep clean the bathroom"],
    statusLines: ["is doing dishes", "is vacuuming", "finished one room", "is folding laundry"] },
  { id: "cooking", label: "Cooking", category: "life", emoji: "🍳", unit: "meals",
    goalSuggestions: ["Meal prep for the week", "Try a new recipe", "Cook dinner from scratch"],
    statusLines: ["is chopping onions", "has something in the oven", "is plating up"] },
  { id: "organising", label: "Organising", category: "life", emoji: "📦", unit: "tasks",
    goalSuggestions: ["Sort out one drawer", "Declutter the wardrobe"],
    statusLines: ["is sorting", "filled a donation bag"] },
  { id: "admin", label: "Life admin & errands", category: "life", emoji: "🧾", unit: "tasks",
    goalSuggestions: ["Pay bills and reply to emails", "Book that appointment"],
    statusLines: ["is on hold", "sent the email", "is filling in a form"] },
  // Explore
  { id: "drawing", label: "Drawing & art", category: "explore", emoji: "🎨", unit: "sessions",
    goalSuggestions: ["Sketch for 30 minutes", "Daily doodle"],
    statusLines: ["is sketching", "is mixing colours"] },
  { id: "music", label: "Music practice", category: "explore", emoji: "🎸", unit: "sessions",
    goalSuggestions: ["Practise guitar for 20 minutes", "Learn one new song"],
    statusLines: ["is tuning", "is practising scales"] },
  { id: "crafts", label: "Crafts", category: "explore", emoji: "🧶", unit: "sessions",
    goalSuggestions: ["Knit a few rows", "Finish a small project"],
    statusLines: ["is knitting", "is gluing things"] },
  { id: "photography", label: "Photography", category: "explore", emoji: "📷", unit: "walks",
    goalSuggestions: ["Photo walk around town", "One photo a day"],
    statusLines: ["found good light", "is editing"] },
];

export const REASONS: { id: Reason; label: string; help: string }[] = [
  { id: "motivation", label: "Motivation", help: "A push to get going" },
  { id: "accountability", label: "Accountability", help: "Someone who notices if I show up" },
  { id: "companionship", label: "Companionship", help: "Not doing it alone" },
  { id: "consistency", label: "Consistency", help: "Building a routine that sticks" },
  { id: "exploration", label: "Trying something new", help: "A friendly way in" },
  { id: "practical", label: "Getting things done", help: "Help to start the boring stuff" },
  { id: "social", label: "Meeting people", help: "People who like what I like" },
];

export const FORMATS: { id: Format; label: string; short: string; help: string }[] = [
  { id: "virtual", label: "Connect virtually", short: "Virtual",
    help: "Audio or a shared timer. Camera is always optional." },
  { id: "in-person", label: "Meet in person", short: "In person",
    help: "Public places only. Your address stays private." },
  { id: "async", label: "Shared goal", short: "Shared goal",
    help: "Work towards the same goal on your own schedule." },
];

export const LEVELS: { id: Level; label: string }[] = [
  { id: "beginner", label: "Beginner" },
  { id: "all", label: "All levels" },
  { id: "experienced", label: "Experienced" },
];

export const TIME_SLOTS: { id: TimeSlot; label: string }[] = [
  { id: "morning", label: "Mornings" },
  { id: "afternoon", label: "Afternoons" },
  { id: "evening", label: "Evenings" },
];

export const CITIES = ["Eindhoven", "Tilburg", "Utrecht", "Amsterdam", "Rotterdam", "Online only"];

/** Words that suggest a private location. In-person activities must use a public place. */
export const PRIVATE_PLACE_WORDS = [
  "my house", "my home", "my place", "my flat", "my apartment", "my room",
  "your house", "your place", "home address", "bedroom", "apartment", "flat ",
];

export const PUBLIC_PLACE_SUGGESTIONS = [
  "Park entrance", "Public library", "Café", "Sports centre", "Train station", "Community centre",
];

export function typeById(id: string): ActivityType {
  return ACTIVITY_TYPES.find((t) => t.id === id) ?? ACTIVITY_TYPES[0];
}

export function categoryOf(typeId: string) {
  const t = typeById(typeId);
  return CATEGORIES.find((c) => c.id === t.category)!;
}

/** Returns an error message if a meeting place does not look like a public place. */
export function validatePublicPlace(place: string): string | null {
  const p = ` ${place.trim().toLowerCase()} `;
  if (p.trim().length < 3) return "Add a public meeting place, like a park entrance or café.";
  if (/\d+\s*[a-z]?\s*,?\s*\d{4}\s?[a-z]{2}/i.test(place) || /\b\d{1,4}[a-z]?\b/.test(p) && /(straat|street|laan|weg|road|avenue|plein)\b/.test(p)) {
    return "Please don't share a street address. Choose a public landmark instead.";
  }
  if (PRIVATE_PLACE_WORDS.some((w) => p.includes(w))) {
    return "In-person activities must meet in a public place, not someone's home.";
  }
  return null;
}

/** Unit for an activity's goal, singular when the amount is 1 ("1 walk", "3 walks", "1 km"). */
export function unitFor(a: { typeId: string; unit?: string }, n?: number): string {
  const unit = a.unit ?? typeById(a.typeId).unit;
  if (n === 1 && unit.endsWith("s")) return unit.slice(0, -1);
  return unit;
}
