import { questXp } from "@/lib/quests";

export function QuestMeta({ category, minutes }: { category: string; minutes: number }) {
  return (
    <div className="quest-meta">
      <span className="badge">{category}</span>
      <span>{minutes} min</span>
      <span className="quest-xp">+{questXp} XP</span>
    </div>
  );
}
