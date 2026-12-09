"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export function QuestPending({ retry, label = "daily quest" }: { retry: ReactNode; label?: string }) {
  const router = useRouter();
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    // Poll for the shared result. After the database lease expires, let the user retry.
    const interval = window.setInterval(() => router.refresh(), 4_000);
    const stop = window.setTimeout(() => {
      window.clearInterval(interval);
      setWaiting(false);
    }, 32_000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(stop);
    };
  }, [router]);

  return (
    <>
      <p className="panel-description" role="status">
        {waiting ? `The ${label} is being generated…` : `The ${label} didn’t load. You can try again.`}
      </p>
      {!waiting && retry}
    </>
  );
}
