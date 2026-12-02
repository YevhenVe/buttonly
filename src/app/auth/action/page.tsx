import { Suspense } from "react";
import type { Metadata } from "next";
import {
  MarketingShell,
  marketingStyles as shell,
} from "@/components/marketing/MarketingShell";
import { AuthAction } from "@/components/auth/AuthAction";

export const metadata: Metadata = {
  title: "Account",
  // The address holds a one-time code: keep it out of search and referrers.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Target of the links in Firebase Auth emails (Templates → action URL). */
export default function AuthActionPage() {
  return (
    <MarketingShell>
      <div className={`${shell.panel} ${shell.panelNarrow}`}>
        <Suspense fallback={<p>Loading…</p>}>
          <AuthAction />
        </Suspense>
      </div>
    </MarketingShell>
  );
}
