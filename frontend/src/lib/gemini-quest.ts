import "server-only";

const categories = ["Social", "Outdoors", "Creative"] as const;

export type QuestSuggestion = {
  title: string;
  instructions: string;
  category: (typeof categories)[number];
  minutes: number;
};

type GeneratedQuest = Omit<QuestSuggestion, "instructions"> & { steps: string[] };

export async function generateQuest(date: string, recentTitles: string[]): Promise<QuestSuggestion> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("Gemini key is missing.");

  const calendarDay = new Date(date + "T00:00:00Z");
  const dayLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(calendarDay);
  const holiday = nearbyHoliday(calendarDay);
  const prompt = [
    "Write one optional daily quest for SOAR, a high-school programming club app in Cincinnati.",
    "Date: " + dayLabel + ". Use the weekday and season when they make the activity more relevant.",
    holiday ? "Nearby calendar event: " + holiday + ". A theme is optional and must be inclusive." : "",
    "Write one specific action a student can finish today. Focus on small acts of connection, accessible outdoor activities, or creative breaks.",
    "Examples: ask a friend for a song recommendation; look for a sign of the season from a safe spot; sketch an object nearby.",
    "Make it free and feasible at school or home, even on a weekend. Give an indoor or solo alternative if the activity depends on weather or another person.",
    "Only suggest ordinary, low-risk activities. Avoid strangers, travel, purchases, photos, physical contact, posting online, sharing personal information, or collecting proof.",
    "Do not repeat these recent titles: " + JSON.stringify(recentTitles),
    "Title: 90 characters maximum. Give 2 or 3 short steps, each 110 characters maximum. Explain how to start and make it clear when the quest is done. Estimate 1–20 minutes.",
  ].filter(Boolean).join("\n");

  const model = "gemini-3.5-flash-lite";
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      safetySettings: [
        "HARM_CATEGORY_HARASSMENT",
        "HARM_CATEGORY_HATE_SPEECH",
        "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        "HARM_CATEGORY_DANGEROUS_CONTENT",
      ].map(category => ({ category, threshold: "BLOCK_LOW_AND_ABOVE" })),
      generationConfig: {
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: "object",
          required: ["title", "steps", "category", "minutes"],
          properties: {
            title: { type: "string" },
            steps: { type: "array", items: { type: "string" }, minItems: 2, maxItems: 3 },
            category: { type: "string", enum: categories },
            minutes: { type: "integer", minimum: 1, maximum: 20 },
          },
        },
      },
    }),
  });
  if (!response.ok) throw new Error("Gemini returned HTTP " + response.status + ".");

  const result: {
    candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  } = await response.json();
  const candidate = result.candidates?.[0];
  const content = candidate?.content?.parts?.filter(part => !part.thought).map(part => part.text).join("");
  if (candidate?.finishReason !== "STOP" || !content) throw new Error("Gemini returned no complete quest.");

  let suggestion: unknown;
  try {
    suggestion = JSON.parse(content);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }
  if (!validQuest(suggestion)) throw new Error("Gemini returned an invalid quest.");
  const title = suggestion.title.trim();
  if (recentTitles.some(recent => recent.trim().toLowerCase() === title.toLowerCase())) {
    throw new Error("Gemini repeated a recent quest.");
  }

  return {
    title,
    // Use line breaks to keep the steps in the existing instructions column.
    instructions: suggestion.steps.map(step => step.trim()).join("\n"),
    category: suggestion.category,
    minutes: suggestion.minutes,
  };
}

function validQuest(value: unknown): value is GeneratedQuest {
  if (!value || typeof value !== "object") return false;
  const quest = value as Record<string, unknown>;
  return validText(quest.title, 90)
    && Array.isArray(quest.steps) && quest.steps.length >= 2 && quest.steps.length <= 3
    && quest.steps.every(step => validText(step, 110))
    && categories.some(category => category === quest.category)
    && typeof quest.minutes === "number" && Number.isInteger(quest.minutes)
    && quest.minutes >= 1 && quest.minutes <= 20;
}

function validText(value: unknown, maxLength: number) {
  return typeof value === "string" && value.trim().length > 0
    && value.trim().length <= maxLength && !/[\u0000-\u001f\u007f]/.test(value);
}

function nearbyHoliday(day: Date) {
  const year = day.getUTCFullYear();
  const nextJanuary = Date.UTC(year + 1, 0, 1);
  const novemberFirst = new Date(Date.UTC(year, 10, 1));
  const thanksgiving = Date.UTC(year, 10, 22 + (4 - novemberFirst.getUTCDay() + 7) % 7);
  const events = [
    { date: Date.UTC(year, 0, 1), name: "New Year's Day" },
    { date: Date.UTC(year, 9, 31), name: "Halloween" },
    { date: thanksgiving, name: "U.S. Thanksgiving" },
    { date: Date.UTC(year, 11, 25), name: "Christmas Day" },
    { date: nextJanuary, name: "New Year's Day" },
  ];
  return events
    .map(event => ({ ...event, distance: Math.abs(event.date - day.getTime()) }))
    .filter(event => event.distance <= 3 * 86_400_000)
    .sort((a, b) => a.distance - b.distance)[0]?.name;
}
