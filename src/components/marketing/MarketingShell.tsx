"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthProvider";
import { BrandLogo } from "@/components/BrandLogo";
import { COMPANY } from "@/lib/legal";
import styles from "./marketing.module.css";

export function MarketingShell({
  children,
  active,
}: {
  children: ReactNode;
  /** Highlight current auth route in the header */
  active?: "login" | "signup" | "home";
}) {
  const { user, loading } = useAuth();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BrandLogo className={styles.logo} height={36} />
        <nav className={styles.nav}>
          {!loading && user ? (
            // Signed in on /signup means there is no page to manage yet.
            active === "signup" ? null : (
              <Link className={`${styles.btn} ${styles.btnPrimary}`} href="/dashboard">
                Dashboard
              </Link>
            )
          ) : (
            <>
              <Link
                href="/login"
                className={styles.btn}
                aria-current={active === "login" ? "page" : undefined}
              >
                Log in
              </Link>
              <Link
                className={`${styles.btn} ${styles.btnPrimary}`}
                href="/signup"
                aria-current={active === "signup" ? "page" : undefined}
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <span>
          © {new Date().getFullYear()}{" "}
          <a href={COMPANY.url} target="_blank" rel="noopener noreferrer">
            {COMPANY.name}
          </a>
          . All rights reserved.
        </span>
        <nav className={styles.footerLinks} aria-label="Legal">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
          <a href={COMPANY.contactUrl} target="_blank" rel="noopener noreferrer">
            Contact
          </a>
        </nav>
      </footer>
    </div>
  );
}

export { styles as marketingStyles };
