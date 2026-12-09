import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { ProfileAvatar } from "@/components/profile-avatar";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const links = [
  ["Quests", "/quests"],
  ["Stats", "/stats"],
  ["Leaderboard", "/leaderboard"],
  ["Polls", "/polls"],
] as const;

export async function SiteHeader({ hideDashboardLink = false }: { hideDashboardLink?: boolean }) {
  let user: User | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      ({ data: { user } } = await supabase.auth.getUser());
    } catch {
      // Keep public pages available if auth cannot be reached temporarily.
    }
  }

  const profileName = user?.user_metadata.full_name;
  const emailName = user?.email?.split("@")[0];
  const name = typeof profileName === "string" ? profileName : emailName || "Account";
  const profileImage = user?.user_metadata.avatar_url || user?.user_metadata.picture;
  const avatar = typeof profileImage === "string" ? profileImage : null;

  return (
    <header className="site-header">
      <div className="header-row">
        <Link className="brand" href="/">Soar</Link>
        <div className="header-account">
          {user ? (
            <>
              {!hideDashboardLink && (
                <Link
                  className="header-dashboard"
                  href="/dashboard"
                >
                  Dashboard
                </Link>
              )}
              <div className="profile-chip">
                <ProfileAvatar key={avatar} name={name} url={avatar} />
                <span className="profile-name">{name}</span>
              </div>
              <form action="/auth/signout" method="post">
                <button className="sign-out" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link
              className="header-login"
              href="/login"
            >
              Get started
            </Link>
          )}
        </div>
        <nav aria-label="Main navigation" className="header-nav">
          {links.map(([label, href]) => (
            <Link className="nav-link" href={href} key={href} prefetch={href === "/quests" ? false : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
