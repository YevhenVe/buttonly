import type { Metadata } from "next";
import Link from "next/link";
import {
  MarketingShell,
  marketingStyles as styles,
} from "@/components/marketing/MarketingShell";
import { COMPANY, LEGAL_UPDATED, MIN_AGE } from "@/lib/legal";
import legal from "../legal.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What personal data Buttonly collects, why, who processes it, and your rights.",
};

export default function PrivacyPolicyPage() {
  return (
    <MarketingShell>
      <div className={`${styles.panel} ${styles.panelWide} ${legal.wrap}`}>
        <h1>Privacy Policy</h1>
        <p className={styles.panelLead}>
          Last updated: {LEGAL_UPDATED}. This policy explains what personal data
          Buttonly collects, why, who processes it, and the rights you have.
        </p>

        <div className={legal.prose}>
          <h2>Who we are</h2>
          <p>
            Buttonly is operated by{" "}
            <a href={COMPANY.url} target="_blank" rel="noopener noreferrer">
              {COMPANY.name}
            </a>{" "}
            (&ldquo;we&rdquo;, &ldquo;us&rdquo;), a company based in the{" "}
            {COMPANY.country}. We are the controller of the personal data
            described here.
          </p>

          <h2>Data we collect</h2>
          <ul>
            <li>
              <strong>Account data:</strong> your email address and either a
              password (stored only as a secure hash by Firebase
              Authentication) or your Google sign-in, which shares your name,
              email and profile photo with us.
            </li>
            <li>
              <strong>Public page content:</strong> username, display name,
              description, avatar and background images, links, colors and
              share settings. <em>This content is public</em> — anyone with your
              link can see it, and search engines and link previews may copy it.
            </li>
            <li>
              <strong>Consent record:</strong> which version of these terms you
              accepted and when.
            </li>
            <li>
              <strong>Technical data:</strong> our hosting and database
              providers record basic request data (IP address, browser type,
              requested URL, time) to keep the service secure and working.
            </li>
          </ul>
          <p>
            We do not run analytics or advertising, we do not build profiles,
            and we never sell or share your personal information for
            advertising.
          </p>

          <h2>Why we use it (legal bases)</h2>
          <ul>
            <li>
              To create your account and host your page — necessary to provide
              the service you asked for (contract).
            </li>
            <li>
              To keep the service secure, prevent spam and abuse, and fix
              problems — our legitimate interests.
            </li>
            <li>
              To publish your page content — your consent, given when you sign
              up, which you can withdraw at any time by deleting your account.
            </li>
            <li>To meet legal obligations, such as answering lawful requests.</li>
          </ul>

          <h2>Service providers</h2>
          <ul>
            <li>
              <strong>Google Firebase</strong> (Google LLC) — sign-in and
              database storage for your account and page.
            </li>
            <li>
              <strong>Our hosting provider</strong> — serves the website and
              keeps short-lived request logs.
            </li>
            <li>
              <strong>Google favicon service</strong> — link icons on public
              pages are loaded from Google, so a visitor&apos;s browser sends
              its IP address to Google when a page shows link icons.
            </li>
          </ul>
          <p>
            These providers process data on our behalf under their own security
            and data-processing terms.
          </p>

          <h2>International transfers</h2>
          <p>
            We are based in the {COMPANY.country} and your data is processed
            there and wherever our providers operate. Where the law requires
            it (for example for users in the EU, EEA, UK or Switzerland),
            transfers rely on safeguards such as the European Commission&apos;s
            Standard Contractual Clauses.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep your data while your account exists. When you delete your
            account from the dashboard, your page, images and sign-in account
            are deleted right away. Your username stays reserved — we keep only
            the username, an internal account ID and the date it was claimed —
            so that nobody can take over your old links. Provider logs and
            backups expire on their own schedules, typically within 30 days.
          </p>

          <h2>Your rights</h2>
          <p>Depending on where you live, you may have the right to:</p>
          <ul>
            <li>access the personal data we hold about you;</li>
            <li>correct it — most of it you can edit in your dashboard;</li>
            <li>
              delete it — use <em>Delete account</em> in your dashboard;
            </li>
            <li>receive a copy in a portable format;</li>
            <li>object to or restrict certain processing;</li>
            <li>withdraw your consent at any time;</li>
            <li>complain to your local data protection authority.</li>
          </ul>
          <p>
            <strong>California residents:</strong> under the CCPA/CPRA you may
            request to know, delete or correct your personal information. We do
            not sell or share personal information, and we will not
            discriminate against you for using your rights.
          </p>
          <p>
            To make a request, use our{" "}
            <a href={COMPANY.contactUrl} target="_blank" rel="noopener noreferrer">
              contact form
            </a>
            . We may ask you to confirm you own the account, and we answer
            within 30 days.
          </p>

          <h2>Children</h2>
          <p>
            Buttonly is not intended for anyone under {MIN_AGE}, and you must be
            at least {MIN_AGE} to create an account. If we learn that a child
            has created an account, we will delete it.
          </p>

          <h2>Cookies and local storage</h2>
          <p>
            We use only essential storage. Cookies are set with{" "}
            <code>SameSite=Lax</code> for up to one year:
          </p>
          <ul>
            <li>
              <strong>Buttonly_age_confirmed_18</strong> — remembers that you
              confirmed you are 18 or older on age-restricted pages.
            </li>
            <li>
              <strong>Buttonly_cookie_consent</strong> — remembers your choice
              in the cookie banner.
            </li>
            <li>
              <strong>Firebase sign-in storage</strong> — keeps you signed in
              (browser local storage / IndexedDB). The dashboard signs you out
              after 30 minutes without activity, and after 7 days at most.
            </li>
            <li>
              <strong>Buttonly_last_activity</strong> — the time you were last
              active in the dashboard, used for that sign-out (local storage).
            </li>
            <li>
              <strong>Buttonly_login_attempts</strong> — counts wrong password
              attempts in this browser; cleared when you sign in with your
              password (local storage).
            </li>
            <li>
              <strong>Buttonly_draft</strong> — unsaved page changes, kept in
              the current tab until you save or discard them (session storage).
            </li>
          </ul>
          <p>
            We do not use advertising or third-party tracking cookies. Any
            future analytics will only load after you click{" "}
            <em>Accept all</em>. You can clear this storage at any time in your
            browser settings.
          </p>

          <h2>Security</h2>
          <p>
            Data is sent over HTTPS, and database access rules allow only you
            to change your page. No system is perfectly secure, so please use a
            strong, unique password.
          </p>

          <h2>Changes to this policy</h2>
          <p>
            We will post any changes here with a new &ldquo;last updated&rdquo;
            date. If a change materially affects how we use your data, we will
            ask you to agree again.
          </p>

          <h2>Contact</h2>
          <p>
            {COMPANY.name} —{" "}
            <a href={COMPANY.contactUrl} target="_blank" rel="noopener noreferrer">
              {COMPANY.contactUrl.replace("https://", "")}
            </a>
            . See also our <Link href="/terms">Terms of Service</Link>.
          </p>
        </div>

        <Link className={`${styles.btn} ${styles.btnPrimary}`} href="/">
          Back to home
        </Link>
      </div>
    </MarketingShell>
  );
}
