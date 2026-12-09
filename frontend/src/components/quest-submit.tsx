"use client";

import { useFormStatus } from "react-dom";

export function QuestSubmit({ complete = false, bonus = false }: { complete?: boolean; bonus?: boolean }) {
  const { pending } = useFormStatus();
  const label = complete ? "Mark complete" : bonus ? "Generate another quest" : "Generate today’s quest";
  const pendingLabel = complete ? "Saving completion…" : "Generating quest…";

  return (
    <button className="quest-link quest-submit" type="submit" disabled={pending}>
      <span aria-hidden="true" className={pending ? "quest-spinner" : undefined}>
        {pending ? null : complete ? "✓" : "✦"}
      </span>
      <span role="status">{pending ? pendingLabel : label}</span>
    </button>
  );
}
