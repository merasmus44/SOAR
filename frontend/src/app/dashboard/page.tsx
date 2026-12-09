import Link from "next/link";
import { redirect } from "next/navigation";
import { PageLayout } from "@/components/page-layout";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const sections = [
  {
    href: "/quests",
    icon: "✳",
    title: "Quests",
    description: "Find a small challenge for today.",
    tone: "soft",
  },
  {
    href: "/stats",
    icon: "↗",
    title: "Your stats",
    description: "See the steps you have taken.",
    tone: "sand",
  },
  {
    href: "/leaderboard",
    icon: "◎",
    title: "Leaderboard",
    description: "See how the community is doing.",
    tone: "blue",
  },
  {
    href: "/polls",
    icon: "☷",
    title: "Polls",
    description: "Share a thought with the group.",
    tone: "rose",
  },
  {
    href: "/settings",
    icon: "⚙",
    title: "Settings",
    description: "Adjust your preferences.",
    tone: "lilac",
  },
];

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <PageLayout>
        <div className="setup-panel">
          <h1 className="setup-title">Finish Supabase setup</h1>
          <p className="setup-description">
            Add your Supabase URL and anon key to <code>.env.local</code>, then restart the website.
          </p>
          <Link
            className="quest-link setup-link"
            href="/login"
          >
            Go to sign in
          </Link>
        </div>
      </PageLayout>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profileName = user.user_metadata.full_name;
  const emailName = user.email?.split("@")[0];
  const name = typeof profileName === "string" && profileName.trim()
    ? profileName
    : emailName || "there";

  return (
    <PageLayout hideDashboardLink>
      <section className="dashboard-welcome page-enter">
        <div className="dashboard-banner">
          <p className="eyebrow">Your Soar space</p>
          <h1 className="dashboard-title">Welcome, {name}.</h1>
          <p className="dashboard-description">
            Choose where you want to go. Take it one step at a time.
          </p>
        </div>
      </section>
      <section className="dashboard-explore">
        <div className="explore-heading">
          <p className="eyebrow">Explore</p>
          <h2 className="explore-title">What would you like to do?</h2>
        </div>
        <div className="dashboard-grid">
          {sections.map((section, index) => (
            <Link
              className="dashboard-card card-enter"
              href={section.href}
              key={section.href}
              prefetch={section.href === "/quests" ? false : undefined}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="dashboard-card-top">
                <span className={`dashboard-icon dashboard-icon--${section.tone}`}>
                  {section.icon}
                </span>
                <span
                  aria-hidden="true"
                  className="dashboard-arrow"
                >
                  ↗
                </span>
              </div>
              <h3 className="dashboard-card-title">{section.title}</h3>
              <p className="dashboard-card-description">{section.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </PageLayout>
  );
}
