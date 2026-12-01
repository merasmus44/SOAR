import Link from "next/link";
import { PageLayout } from "@/components/page-layout";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  let signedIn = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      signedIn = Boolean(user);
    } catch {
      // Keep the welcome page available if the auth service is temporarily unavailable.
    }
  }

  return (
    <PageLayout hideHeader>
      <section className="home-welcome page-enter">
        <p className="home-label">SOAR</p>
        <h1 className="home-title">Welcome to Soar.</h1>
        <p className="home-description">Daily quests, small games, and ways to connect. Take a moment for yourself and make today count.</p>
        <Link className="home-link" href={signedIn ? "/dashboard" : "/login"}>
          {signedIn ? "Go to dashboard" : "Get started"} <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </PageLayout>
  );
}
