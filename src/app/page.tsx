"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthProvider";
import {
  MarketingShell,
  marketingStyles as styles,
} from "@/components/marketing/MarketingShell";

export default function Home() {
  const { user, configured } = useAuth();

  return (
    <MarketingShell active="home">
      <div className={`${styles.panel} ${styles.panelWide}`}>
        <h1>One link for everything you share</h1>
        <p className={styles.panelLead}>
          Customize your avatar, background, buttons, and share bar. Your page
          lives at a personal URL, free for all.
        </p>
        {/* Signed-in users already have "Dashboard" in the header. */}
        {!user ? (
          <div className={styles.ctaRow}>
            <Link className={`${styles.btn} ${styles.btnPrimary}`} href="/signup">
              Create your page
            </Link>
            <Link className={styles.btn} href="/login">
              I already have an account
            </Link>
          </div>
        ) : null}
        <p className={styles.tip}>
          We store only what your page needs: your email, how you sign in,
          and the content you choose to publish. No ads, no tracking, no data
          selling. See our <Link href="/privacy">Privacy Policy</Link> and{" "}
          <Link href="/terms">Terms of Service</Link>.
        </p>
        {!configured ? (
          <p className={styles.tip}>
            Tip: add Firebase keys to <code>.env.local</code> before signing up.
          </p>
        ) : null}
      </div>
    </MarketingShell>
  );
}
