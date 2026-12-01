import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

type PageLayoutProps = {
  children: ReactNode;
  hideHeader?: boolean;
  hideDashboardLink?: boolean;
};

export function PageLayout({
  children,
  hideHeader = false,
  hideDashboardLink = false,
}: PageLayoutProps) {
  return (
    <div className="site-layout">
      {!hideHeader && <SiteHeader hideDashboardLink={hideDashboardLink} />}
      <main className="site-main">{children}</main>
      <SiteFooter />
    </div>
  );
}
