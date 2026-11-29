import type { Activity, GoalCheckIn, Group, LookingFor, MatchConn, Message, SessionLog, User } from "@/lib/types";

export const ME = "me";

const COLORS = ["#F97366", "#F6A84B", "#5BB98C", "#4F9DDE", "#9B7BE0", "#E278B4", "#3FB6B2", "#C9A227"];

type Extra = Pick<User, "age" | "gender" | "groupPref"> & { lookingFor: Omit<LookingFor, "id">[] };

/** Swipe-profile details: age, optional gender, group preference and "currently looking for". */
const EXTRA: Record<string, Extra> = {
  u1: { age: 29, gender: "woman", groupPref: ["one-to-one", "small-group"], lookingFor: [
    { typeId: "running", text: "Run 5 km on Saturday mornings", level: "beginner", format: "in-person", slot: "morning" },
    { typeId: "cooking", text: "Swap healthy recipes", level: "all", format: "async" }] },
  u2: { age: 24, gender: "woman", groupPref: ["one-to-one", "small-group"], lookingFor: [
    { typeId: "study", text: "Need a study partner this week", level: "all", format: "virtual", slot: "morning" },
    { typeId: "reading", text: "Read one book a month together", level: "all", format: "async" }] },
  u3: { age: 31, gender: "man", groupPref: ["one-to-one"], lookingFor: [
    { typeId: "gym", text: "Looking for a gym partner, 3x a week", level: "all", format: "in-person", slot: "evening" }] },
  u4: { age: 33, gender: "woman", groupPref: ["small-group"], lookingFor: [
    { typeId: "work", text: "Cowork virtually most mornings", level: "all", format: "virtual", slot: "morning" },
    { typeId: "drawing", text: "Sketch together once a week", level: "all", format: "virtual", slot: "evening" }] },
  u5: { age: 27, gender: "man", groupPref: ["one-to-one", "small-group"], lookingFor: [
    { typeId: "language", text: "Practise speaking Dutch", level: "beginner", format: "virtual", slot: "evening" },
    { typeId: "music", text: "Someone to practise guitar alongside", level: "beginner", format: "virtual", slot: "evening" }] },
  u6: { age: 36, gender: "woman", groupPref: ["small-group", "open"], lookingFor: [
    { typeId: "cooking", text: "Meal prep together on Sundays", level: "all", format: "virtual", slot: "afternoon" },
    { typeId: "cleaning", text: "Sunday reset company", level: "all", format: "virtual", slot: "afternoon" }] },
  u7: { age: 34, gender: "man", groupPref: ["small-group", "open"], lookingFor: [
    { typeId: "photography", text: "Explore photo spots at golden hour", level: "all", format: "in-person", slot: "afternoon" },
    { typeId: "cycling", text: "Weekend rides, chatty pace", level: "all", format: "in-person", slot: "morning" }] },
  u8: { age: 30, gender: "woman", groupPref: ["small-group", "open"], lookingFor: [
    { typeId: "yoga", text: "Gentle morning yoga, camera off", level: "all", format: "virtual", slot: "morning" }] },
  u9: { age: 28, gender: "man", groupPref: ["one-to-one"], lookingFor: [
    { typeId: "writing", text: "Write 500 words every evening", level: "all", format: "virtual", slot: "evening" },
    { typeId: "home-workout", text: "Quick home workouts before dinner", level: "all", format: "virtual", slot: "evening" }] },
  u10: { age: 25, gender: "non-binary", groupPref: ["small-group", "open"], lookingFor: [
    { typeId: "crafts", text: "Try a new hobby every month", level: "beginner", format: "in-person", slot: "afternoon" },
    { typeId: "drawing", text: "Draw-along buddy", level: "beginner", format: "virtual", slot: "evening" }] },
  u11: { age: 41, gender: "man", groupPref: ["one-to-one", "small-group"], lookingFor: [
    { typeId: "admin", text: "Life admin power hour, weekly", level: "all", format: "virtual", slot: "evening" },
    { typeId: "walking", text: "Lunchtime walks", level: "all", format: "async" }] },
  u12: { age: 27, gender: "woman", groupPref: ["small-group"], lookingFor: [
    { typeId: "team-sports", text: "Looking for someone to play padel with", level: "all", format: "in-person", slot: "evening" },
    { typeId: "running", text: "Evening 5K buddy", level: "all", format: "in-person", slot: "evening" }] },
  u13: { age: 21, gender: "man", groupPref: ["one-to-one"], lookingFor: [
    { typeId: "study", text: "Study buddy for exam season", level: "beginner", format: "virtual", slot: "afternoon" },
    { typeId: "gym", text: "Want to start going to the gym", level: "beginner", format: "in-person", slot: "afternoon" }] },
  u14: { age: 38, gender: "woman", groupPref: ["small-group", "open"], lookingFor: [
    { typeId: "reading", text: "Book club with tea", level: "all", format: "in-person", slot: "evening" }] },
  u15: { age: 32, gender: "man", groupPref: ["one-to-one", "small-group"], lookingFor: [
    { typeId: "walking", text: "Sunday long walks", level: "all", format: "in-person", slot: "morning" },
    { typeId: "home-workout", text: "15-minute morning circuit", level: "all", format: "virtual", slot: "morning" }] },
};

function u(
  id: string,
  name: string,
  i: number,
  rest: Omit<User, "id" | "name" | "avatarColor" | keyof Extra>,
): User {
  const x = EXTRA[id];
  return {
    id,
    name,
    avatarColor: COLORS[i % COLORS.length],
    ...rest,
    ...x,
    lookingFor: x.lookingFor.map((l, n) => ({ ...l, id: `${id}-l${n}` })),
  };
}

/** Demo users who have already liked me, so right swipes on them match. A real backend replaces this. */
export const LIKES_ME = ["u1", "u2", "u4", "u7", "u9", "u12", "u13", "u15"];

export function makeSeedMatches(now: Date): { matches: MatchConn[]; messages: Message[] } {
  const d = (h: number) => new Date(now.getTime() - h * 36e5).toISOString();
  return {
    matches: [
      { id: "m1", userId: "u15", typeId: "walking", reasons: ["Both into walking", "Free mornings too"], suggestedPlan: "Sunday 10:00 · 8 km walk", createdAt: d(30), status: "chatting" },
      { id: "m2", userId: "u2", typeId: "study", reasons: ["Both into studying", "Also here for accountability"], suggestedPlan: "Tomorrow 14:00 · 50-minute study block", createdAt: d(3), status: "new" },
    ],
    messages: [
      { id: "msg1", matchId: "m1", from: "u15", kind: "text", text: "Hey! Saw you like walking too. I do a long one most Sundays.", at: d(29) },
      { id: "msg2", matchId: "m1", from: ME, kind: "text", text: "Sounds great, I'd love to join one.", at: d(28) },
      { id: "msg3", matchId: "m1", from: "u15", kind: "invite", activityId: "a3", at: d(27) },
    ],
  };
}

export const SEED_USERS: User[] = [
  u("u1", "Sam", 0, { city: "Eindhoven", neighbourhood: "Strijp", bio: "Getting back into running after a long break. Slow and steady!", interests: ["running", "walking", "cooking"], reasons: ["motivation", "consistency"], formats: ["in-person", "async"], availability: ["morning", "evening"], level: "beginner", verified: true, sessionsCompleted: 34 }),
  u("u2", "Noor", 1, { city: "Eindhoven", neighbourhood: "Centrum", bio: "Master's student. Library regular. Bad at starting, good once I'm going.", interests: ["study", "reading", "yoga"], reasons: ["accountability", "companionship"], formats: ["virtual", "in-person"], availability: ["morning", "afternoon"], level: "all", verified: true, sessionsCompleted: 81 }),
  u("u3", "Daan", 2, { city: "Tilburg", neighbourhood: "Reeshof", bio: "Gym 3x a week, always happy to show beginners around.", interests: ["gym", "cycling", "team-sports"], reasons: ["social", "motivation"], formats: ["in-person"], availability: ["evening"], level: "experienced", verified: true, sessionsCompleted: 120 }),
  u("u4", "Amara", 3, { city: "Eindhoven", neighbourhood: "Woensel", bio: "Freelance designer. I cowork virtually most mornings.", interests: ["work", "drawing", "cleaning"], reasons: ["accountability", "practical"], formats: ["virtual", "async"], availability: ["morning"], level: "all", verified: false, sessionsCompleted: 57 }),
  u("u5", "Lucas", 4, { city: "Utrecht", neighbourhood: "Lombok", bio: "Learning Dutch and guitar. Very much a beginner at both.", interests: ["language", "music", "walking"], reasons: ["exploration", "consistency"], formats: ["virtual", "async"], availability: ["evening"], level: "beginner", verified: true, sessionsCompleted: 19 }),
  u("u6", "Mei", 5, { city: "Eindhoven", neighbourhood: "Stratum", bio: "Meal prep Sundays. Cleaning is easier with company.", interests: ["cooking", "cleaning", "organising"], reasons: ["companionship", "practical"], formats: ["virtual"], availability: ["afternoon", "evening"], level: "all", verified: true, sessionsCompleted: 44 }),
  u("u7", "Jonas", 6, { city: "Eindhoven", neighbourhood: "Gestel", bio: "Cyclist and amateur photographer.", interests: ["cycling", "photography", "running"], reasons: ["social", "exploration"], formats: ["in-person", "async"], availability: ["morning", "afternoon"], level: "experienced", verified: true, sessionsCompleted: 66 }),
  u("u8", "Fatima", 7, { city: "Rotterdam", neighbourhood: "Kralingen", bio: "Yoga teacher in training. Gentle sessions, all welcome.", interests: ["yoga", "walking", "reading"], reasons: ["companionship", "consistency"], formats: ["virtual", "in-person"], availability: ["morning"], level: "all", verified: true, sessionsCompleted: 98 }),
  u("u9", "Tom", 0, { city: "Eindhoven", neighbourhood: "Centrum", bio: "Software dev, writing a novel on the side.", interests: ["writing", "work", "home-workout"], reasons: ["accountability", "consistency"], formats: ["virtual", "async"], availability: ["evening"], level: "all", verified: false, sessionsCompleted: 23 }),
  u("u10", "Sofia", 1, { city: "Amsterdam", neighbourhood: "Oost", bio: "Trying one new hobby every month. This month: crochet.", interests: ["crafts", "drawing", "language"], reasons: ["exploration", "social"], formats: ["virtual", "in-person"], availability: ["afternoon", "evening"], level: "beginner", verified: true, sessionsCompleted: 12 }),
  u("u11", "Ravi", 2, { city: "Eindhoven", neighbourhood: "Tongelre", bio: "Parent of two. Life admin hour is my favourite hour, honestly.", interests: ["admin", "organising", "walking"], reasons: ["practical", "accountability"], formats: ["virtual", "async"], availability: ["evening"], level: "all", verified: true, sessionsCompleted: 40 }),
  u("u12", "Emma", 3, { city: "Eindhoven", neighbourhood: "Strijp", bio: "Padel addict, recruiting new players.", interests: ["team-sports", "gym", "running"], reasons: ["social", "motivation"], formats: ["in-person"], availability: ["afternoon", "evening"], level: "all", verified: true, sessionsCompleted: 73 }),
  u("u13", "Yusuf", 4, { city: "Tilburg", neighbourhood: "Centrum", bio: "Studying for my exams, need a study buddy.", interests: ["study", "gym", "language"], reasons: ["accountability", "motivation"], formats: ["virtual", "in-person"], availability: ["afternoon"], level: "beginner", verified: false, sessionsCompleted: 8 }),
  u("u14", "Lotte", 5, { city: "Utrecht", neighbourhood: "Centrum", bio: "Book club host. Bring tea.", interests: ["reading", "writing", "crafts"], reasons: ["companionship", "social"], formats: ["virtual", "in-person"], availability: ["evening"], level: "all", verified: true, sessionsCompleted: 52 }),
  u("u15", "Kofi", 6, { city: "Eindhoven", neighbourhood: "Woensel", bio: "Home workouts and Sunday long walks.", interests: ["home-workout", "walking", "cooking"], reasons: ["consistency", "companionship"], formats: ["virtual", "async", "in-person"], availability: ["morning", "evening"], level: "all", verified: true, sessionsCompleted: 61 }),
];

function at(now: Date, dayOffset: number, hour: number, minute = 0) {
  const d = new Date(now);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

type A = Omit<Activity, "createdAt" | "visibility" | "cameraOptional"> &
  Partial<Pick<Activity, "visibility" | "cameraOptional">>;

export function makeSeedActivities(now: Date): Activity[] {
  const created = new Date(now.getTime() - 3 * 864e5).toISOString();
  const list: A[] = [
    // Move — in person
    { id: "a1", typeId: "running", title: "Beginner 5K, no one left behind", hostId: "u1", format: "in-person", goal: "Run 5 km at a comfortable pace", level: "beginner", startsAt: at(now, 1, 7, 30), durationMin: 45, recurring: "weekly", meetingPlace: "Philips de Jongh Park, main entrance", city: "Eindhoven", visibility: "open", maxParticipants: 6, participantIds: ["u1", "u7", "u15"] },
    { id: "a2", typeId: "gym", title: "Gym intro: first full-body session", hostId: "u3", format: "in-person", goal: "Full-body beginner workout", level: "beginner", startsAt: at(now, 2, 19), durationMin: 60, meetingPlace: "Sportcentrum reception desk", city: "Tilburg", maxParticipants: 4, participantIds: ["u3", "u13"] },
    { id: "a3", typeId: "walking", title: "Sunday long walk + coffee", hostId: "u15", format: "in-person", goal: "Walk 8 km, then coffee", level: "all", startsAt: at(now, 4, 10), durationMin: 120, recurring: "weekly", meetingPlace: "Genneper Parken visitor centre", city: "Eindhoven", maxParticipants: 10, participantIds: ["u15", "u1", "u11", "u8"] },
    { id: "a4", typeId: "team-sports", title: "Padel for total beginners", hostId: "u12", format: "in-person", goal: "Learn to play padel", level: "beginner", startsAt: at(now, 3, 18, 30), durationMin: 90, meetingPlace: "Padel club courts, Strijp-S", city: "Eindhoven", maxParticipants: 4, participantIds: ["u12", "u3"] },
    { id: "a5", typeId: "cycling", title: "Easy Saturday ride", hostId: "u7", format: "in-person", goal: "Ride 30 km at a chatty pace", level: "all", startsAt: at(now, 5, 9), durationMin: 120, meetingPlace: "Central station bike park exit", city: "Eindhoven", maxParticipants: 8, participantIds: ["u7"] },
    // Move — virtual
    { id: "a6", typeId: "home-workout", title: "15-minute morning circuit", hostId: "u15", format: "virtual", goal: "15-minute bodyweight circuit", level: "all", startsAt: at(now, 0, 7), durationMin: 15, recurring: "daily", virtualMode: "audio", maxParticipants: 12, participantIds: ["u15", "u9", "u5"] },
    { id: "a7", typeId: "yoga", title: "Gentle stretch, camera off", hostId: "u8", format: "virtual", goal: "20 minutes of gentle yoga", level: "all", startsAt: at(now, 1, 8), durationMin: 20, recurring: "daily", virtualMode: "audio", maxParticipants: 20, participantIds: ["u8", "u2", "u10"] },
    // Move — async
    { id: "a8", typeId: "walking", title: "Walk 30 min × 4 this week", hostId: "u11", format: "async", goal: "Walk 30 minutes, 4 times this week", level: "all", startsAt: at(now, -2, 0), durationMin: 30, target: 4, maxParticipants: 30, participantIds: ["u11", "u1", "u15", "u5", ME] },
    { id: "a9", typeId: "running", title: "November 50 km club", hostId: "u7", format: "async", goal: "Run 50 km this month", level: "all", startsAt: at(now, -10, 0), durationMin: 30, target: 50, maxParticipants: 50, participantIds: ["u7", "u1", "u12"] },
    // Focus — virtual
    { id: "a10", typeId: "study", title: "Silent study hall (50/10)", hostId: "u2", format: "virtual", goal: "Two focused 50-minute blocks", level: "all", startsAt: at(now, 0, 14), durationMin: 50, recurring: "daily", virtualMode: "timer", maxParticipants: 20, participantIds: ["u2", "u13", "u9", "u4"] },
    { id: "a11", typeId: "work", title: "Freelancers' morning cowork", hostId: "u4", format: "virtual", goal: "Plan the day and do the hardest task first", level: "all", startsAt: at(now, 1, 9), durationMin: 50, recurring: "daily", virtualMode: "audio", maxParticipants: 8, participantIds: ["u4", "u9"] },
    { id: "a12", typeId: "writing", title: "500 words before bed", hostId: "u9", format: "virtual", goal: "Write 500 words", level: "all", startsAt: at(now, 0, 21), durationMin: 25, recurring: "daily", virtualMode: "timer", maxParticipants: 10, participantIds: ["u9", "u14"] },
    { id: "a13", typeId: "language", title: "Dutch practice, beginners welcome", hostId: "u5", format: "virtual", goal: "Practise speaking for 20 minutes", level: "beginner", startsAt: at(now, 2, 20), durationMin: 30, recurring: "weekly", virtualMode: "audio", maxParticipants: 6, participantIds: ["u5", "u10", "u13"] },
    // Focus — in person / async
    { id: "a14", typeId: "study", title: "Library study buddies", hostId: "u2", format: "in-person", goal: "Revise for exams together", level: "all", startsAt: at(now, 2, 10), durationMin: 180, meetingPlace: "Public library, ground floor tables", city: "Eindhoven", maxParticipants: 5, participantIds: ["u2", "u13"] },
    { id: "a15", typeId: "reading", title: "Read 4 books this month", hostId: "u14", format: "async", goal: "Finish 4 books this month", level: "all", startsAt: at(now, -12, 0), durationMin: 30, target: 4, unit: "books", maxParticipants: 40, participantIds: ["u14", "u2", "u8", ME] },
    // Life
    { id: "a16", typeId: "cleaning", title: "Sunday reset: 30-minute tidy", hostId: "u6", format: "virtual", goal: "15-minute reset, then one room", level: "all", startsAt: at(now, 0, 17), durationMin: 30, recurring: "weekly", virtualMode: "audio", maxParticipants: 10, participantIds: ["u6", "u4", "u11"] },
    { id: "a17", typeId: "cooking", title: "Meal prep together", hostId: "u6", format: "virtual", goal: "Meal prep for the week", level: "all", startsAt: at(now, 4, 15), durationMin: 90, recurring: "weekly", virtualMode: "audio", maxParticipants: 8, participantIds: ["u6", "u15", "u1"] },
    { id: "a18", typeId: "admin", title: "Life admin power hour", hostId: "u11", format: "virtual", goal: "Pay bills and reply to emails", level: "all", startsAt: at(now, 1, 20), durationMin: 60, recurring: "weekly", virtualMode: "timer", maxParticipants: 12, participantIds: ["u11", "u4", "u9"] },
    { id: "a19", typeId: "organising", title: "Declutter challenge: 1 drawer a day", hostId: "u6", format: "async", goal: "Sort out one drawer a day", level: "all", startsAt: at(now, -3, 0), durationMin: 15, target: 7, maxParticipants: 30, participantIds: ["u6", "u11"] },
    // Explore
    { id: "a20", typeId: "drawing", title: "Draw-along, any skill", hostId: "u10", format: "virtual", goal: "Sketch for 30 minutes", level: "beginner", startsAt: at(now, 3, 19), durationMin: 45, recurring: "weekly", virtualMode: "audio", maxParticipants: 10, participantIds: ["u10", "u4"] },
    { id: "a21", typeId: "photography", title: "Golden-hour photo walk", hostId: "u7", format: "in-person", goal: "Photo walk around town", level: "all", startsAt: at(now, 3, 16, 30), durationMin: 90, meetingPlace: "Market square fountain", city: "Eindhoven", maxParticipants: 8, participantIds: ["u7", "u10"] },
    { id: "a22", typeId: "music", title: "Practise your instrument, together", hostId: "u5", format: "virtual", goal: "Practise for 20 minutes", level: "all", startsAt: at(now, 1, 19), durationMin: 25, recurring: "daily", virtualMode: "timer", maxParticipants: 10, participantIds: ["u5"] },
    { id: "a23", typeId: "crafts", title: "Crochet café", hostId: "u10", format: "in-person", goal: "Finish a small project", level: "beginner", startsAt: at(now, 6, 14), durationMin: 120, meetingPlace: "Community centre café", city: "Amsterdam", maxParticipants: 8, participantIds: ["u10", "u14"] },
    { id: "a24", typeId: "yoga", title: "Park yoga (weather permitting)", hostId: "u8", format: "in-person", goal: "Gentle outdoor flow", level: "all", startsAt: at(now, 5, 9, 30), durationMin: 60, meetingPlace: "Kralingse Bos, lake-side lawn", city: "Rotterdam", maxParticipants: 15, participantIds: ["u8"] },
  ];
  return list.map((a) => ({
    visibility: "open",
    cameraOptional: a.format === "virtual" ? true : undefined,
    createdAt: created,
    ...a,
  }));
}

export const SEED_GROUPS: Group[] = [
  { id: "g1", name: "Eindhoven Easy Runners", typeId: "running", description: "Slow runs, no pressure, coffee after.", memberIds: ["u1", "u7", "u12", "u15"], city: "Eindhoven" },
  { id: "g2", name: "Morning Coworkers", typeId: "work", description: "Daily virtual sessions for freelancers and remote workers.", memberIds: ["u4", "u9", "u2"] },
  { id: "g3", name: "Sunday Resetters", typeId: "cleaning", description: "Tidy the house together every Sunday.", memberIds: ["u6", "u11", "u4"] },
  { id: "g4", name: "New Hobby Club", typeId: "crafts", description: "One new hobby a month, beginners only.", memberIds: ["u10", "u14", "u5"] },
  { id: "g5", name: "Exam Season Crew", typeId: "study", description: "Study buddies for students at any school.", memberIds: ["u2", "u13"] },
];

export function makeSeedCheckIns(now: Date): GoalCheckIn[] {
  const d = (days: number) => new Date(now.getTime() - days * 864e5).toISOString();
  return [
    { id: "c1", activityId: "a8", userId: "u11", amount: 1, note: "Lunchtime loop", at: d(1) },
    { id: "c2", activityId: "a8", userId: "u1", amount: 1, at: d(1) },
    { id: "c3", activityId: "a8", userId: "u15", amount: 2, note: "Two walks yesterday", at: d(0.5) },
    { id: "c4", activityId: "a8", userId: "u5", amount: 1, at: d(2) },
    { id: "c5", activityId: "a8", userId: ME, amount: 1, note: "Walked to the shops", at: d(1.5) },
    { id: "c6", activityId: "a9", userId: "u7", amount: 21, at: d(1) },
    { id: "c7", activityId: "a9", userId: "u1", amount: 9, at: d(2) },
    { id: "c8", activityId: "a9", userId: "u12", amount: 14, at: d(3) },
    { id: "c9", activityId: "a15", userId: "u14", amount: 2, at: d(4) },
    { id: "c10", activityId: "a15", userId: "u2", amount: 1, at: d(5) },
    { id: "c11", activityId: "a15", userId: ME, amount: 1, note: "Finally finished it", at: d(3) },
    { id: "c12", activityId: "a19", userId: "u6", amount: 3, at: d(1) },
  ];
}

export function makeSeedSessions(now: Date): SessionLog[] {
  const d = (days: number) => new Date(now.getTime() - days * 864e5).toISOString();
  return [
    { id: "s1", activityId: "a10", typeId: "study", intention: "Finish reading for seminar", minutes: 50, completedAt: d(1), feeling: 4, partnerIds: ["u2", "u13"] },
    { id: "s2", activityId: "a16", typeId: "cleaning", intention: "Kitchen and laundry", minutes: 30, completedAt: d(3), feeling: 5, partnerIds: ["u6"] },
    { id: "s3", activityId: "a6", typeId: "home-workout", intention: "Just show up", minutes: 15, completedAt: d(4), feeling: 3, partnerIds: ["u15"] },
    { id: "s4", activityId: null, typeId: "walking", intention: "Clear my head", minutes: 25, completedAt: d(6), feeling: 4, partnerIds: [] },
  ];
}
