import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { generateQuest, type QuestSuggestion } from "@/lib/gemini-quest";
import type { questClient } from "@/lib/quests";

type DailyQuest = QuestSuggestion & { quest_date: string };
type DailyQuestResult =
  | { status: "ready"; quest: DailyQuest }
  | { status: "empty" }
  | { status: "pending" }
  | { status: "unavailable" };

const fields = "quest_date, title, instructions, category, minutes";

export async function getDailyQuest(
  db: Awaited<ReturnType<typeof questClient>>,
  date: string,
  bonus = false,
): Promise<DailyQuestResult> {
  const table = bonus ? "bonus_quests" : "daily_quests";
  const existing = await db.from(table).select(fields).eq("quest_date", date).maybeSingle();
  if (existing.error) {
    console.error("Daily quest read failed:", existing.error.code);
    return { status: "unavailable" };
  }
  if (existing.data) return { status: "ready", quest: existing.data as DailyQuest };
  return { status: "empty" };
}

export async function createDailyQuest(
  db: Awaited<ReturnType<typeof questClient>>,
  date: string,
  bonus = false,
): Promise<DailyQuestResult> {
  const existing = await getDailyQuest(db, date, bonus);
  if (existing.status !== "empty") return existing;

  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!secret || !process.env.GEMINI_API_KEY?.trim()) {
    console.error("Daily quest setup needs SUPABASE_SECRET_KEY and GEMINI_API_KEY.");
    return { status: "unavailable" };
  }

  // Keep publishing permissions separate from the signed-in user's session.
  const admin = createClient(getSupabaseConfig().url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const claim = await admin.rpc(bonus ? "claim_bonus_quest" : "claim_daily_quest", { target_date: date });
  if (claim.error) {
    console.error("Daily quest claim failed:", claim.error.code);
    return { status: "unavailable" };
  }
  if (!claim.data) return readAfterRace(db, date, bonus);

  const recent = await db.from("daily_quests").select("title")
    .lte("quest_date", date).order("quest_date", { ascending: false }).limit(7);
  if (bonus && recent.error) return { status: "unavailable" };
  const recentTitles = recent.data?.map(quest => quest.title) ?? [];

  let suggestion: QuestSuggestion;
  try {
    suggestion = await generateQuest(date, recentTitles);
  } catch (error) {
    // Keep a quest available if the provider is down, over quota, or rejects the response.
    console.warn("Using a backup daily quest:", error instanceof Error ? error.message : "Gemini request failed.");
    suggestion = backupQuests.find(quest => !recentTitles.includes(quest.title))
      ?? backupQuests.reduce((oldest, quest) =>
        recentTitles.indexOf(quest.title) > recentTitles.indexOf(oldest.title) ? quest : oldest);
  }

  const saved = await admin.from(bonus ? "bonus_quests" : "daily_quests")
    .insert({ quest_date: date, ...suggestion })
    .select(fields)
    .single();

  // If the lease expired during a slow request, another request may have saved the quest.
  if (saved.error?.code === "23505") return readAfterRace(db, date, bonus);
  if (saved.error || !saved.data) {
    console.error("Daily quest save failed:", saved.error?.code);
    return { status: "unavailable" };
  }
  return { status: "ready", quest: saved.data as DailyQuest };
}

async function readAfterRace(db: Awaited<ReturnType<typeof questClient>>, date: string, bonus: boolean): Promise<DailyQuestResult> {
  const result = await getDailyQuest(db, date, bonus);
  return result.status === "empty" ? { status: "pending" } : result;
}

const backupQuests: QuestSuggestion[] = [
  {
    title: "Trade song recommendations",
    instructions: "Think of one song you’d recommend.\nIf a friend is free, ask what they’ve been listening to and trade suggestions.\nIf you’re on your own, save your recommendation for next time you talk.",
    category: "Social",
    minutes: 5,
  },
  {
    title: "Notice a sign of the season",
    instructions: "Take a minute to look outside from a window or a safe spot.\nFind one clue about the season, like the light or the leaves.\nDescribe the clue to yourself in one sentence.",
    category: "Outdoors",
    minutes: 5,
  },
  {
    title: "Sketch something nearby",
    instructions: "Choose an object near you and grab paper or open a sketch app.\nDraw its outline, then add one detail you noticed while looking at it.",
    category: "Creative",
    minutes: 5,
  },
];
