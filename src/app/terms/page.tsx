import type { Metadata } from "next";
import Link from "next/link";
import {
  MarketingShell,
  marketingStyles as styles,
} from "@/components/marketing/MarketingShell";
import { COMPANY, LEGAL_UPDATED, MIN_AGE } from "@/lib/legal";
import legal from "../legal.module.css";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using Buttonly and publishing a link page.",
};

export default function TermsPage() {
  const contact = (
    <a href={COMPANY.contactUrl} target="_blank" rel="noopener noreferrer">
      contact form
    </a>
  );

  return (
    <MarketingShell>
      <div className={`${styles.panel} ${styles.panelWide} ${legal.wrap}`}>
        <h1>Terms of Service</h1>
        <p className={styles.panelLead}>
          Last updated: {LEGAL_UPDATED}. By creating an account or using
          Buttonly you agree to these terms and to our{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>

        <div className={legal.prose}>
          <h2>1. Who we are</h2>
          <p>
            Buttonly is a free link-page service operated by{" "}
            <a href={COMPANY.url} target="_blank" rel="noopener noreferrer">
              {COMPANY.name}
            </a>
            , a company based in the {COMPANY.country} (&ldquo;we&rdquo;,
            &ldquo;us&rdquo;).
          </p>

          <h2>2. Who can use Buttonly</h2>
          <p>
            You must be at least {MIN_AGE} years old and able to form a binding
            agreement. Pages with adult content may only be created and viewed
            by adults, where that content is legal.
          </p>

          <h2>3. Your account</h2>
          <p>
            Keep your sign-in details safe — you are responsible for what
            happens under your account. Tell us through our {contact} if you
            think someone else has accessed it.
          </p>

          <h2>4. Usernames</h2>
          <p>
            Usernames are first come, first served. You may not pick one that
            impersonates a person or brand or infringes a trademark. A username
            cannot be changed or transferred, and after an account is deleted it
            is never given to anyone else. We may remove a username that breaks
            these terms.
          </p>

          <h2>5. Your content</h2>
          <p>
            You keep ownership of what you publish. You give us a worldwide,
            non-exclusive, royalty-free license to store, display and share it
            (including in link previews) only to run Buttonly. Your page is
            public, so publish only what you are allowed to share and are happy
            for anyone to see.
          </p>

          <h2>6. What is not allowed</h2>
          <ul>
            <li>illegal content, or links to it;</li>
            <li>malware, phishing, scams or misleading redirects;</li>
            <li>spam, or pages created in bulk or by automated means;</li>
            <li>impersonating another person or organization;</li>
            <li>harassment, threats, or hate against protected groups;</li>
            <li>
              any sexual content involving minors — we report it to the
              authorities;
            </li>
            <li>sharing intimate images of someone without their consent;</li>
            <li>adult content without turning on the 18+ setting;</li>
            <li>content that infringes copyright, trademarks or privacy;</li>
            <li>
              attacking, overloading, scraping or bypassing the security of the
              service.
            </li>
          </ul>

          <h2>7. Enforcement</h2>
          <p>
            We may remove content, hide a page, or suspend or delete an account
            that breaks these terms or puts others at risk — where possible we
            will tell you why. You can report a page through our {contact}.
          </p>

          <h2>8. Copyright complaints</h2>
          <p>
            If you believe a page infringes your copyright, send us a notice
            through our {contact} with: your contact details, the work you own,
            the link to the page, a statement that you believe in good faith
            the use is not authorized, a statement under penalty of perjury that
            your notice is accurate and you are the owner or authorized to act
            for them, and your signature (a typed full name is fine).
          </p>

          <h2>9. The service</h2>
          <p>
            Buttonly is free and provided &ldquo;as is&rdquo; and &ldquo;as
            available&rdquo;. We may change, limit or stop any part of it, and
            we do not promise it will always be available or error-free.
          </p>

          <h2>10. Limitation of liability</h2>
          <p>
            To the fullest extent the law allows, we are not liable for
            indirect, incidental or consequential damages, lost data or lost
            profits, and our total liability for any claim is limited to USD
            50. Nothing in these terms limits liability that cannot be limited
            by law, or your rights as a consumer under the laws of your country.
          </p>

          <h2>11. Indemnity</h2>
          <p>
            If someone makes a claim against us because of your content or your
            breach of these terms, you agree to cover our reasonable costs, as
            far as the law allows.
          </p>

          <h2>12. Ending your account</h2>
          <p>
            You can delete your account at any time from your dashboard. These
            sections survive termination: 5 (license to the extent content was
            already shared), 10, 11 and 13.
          </p>

          <h2>13. Governing law</h2>
          <p>
            These terms are governed by the laws of the State of{" "}
            {COMPANY.state}, USA, and applicable U.S. federal law, without
            regard to conflict-of-law rules. Disputes will be heard in the state
            or federal courts located in {COMPANY.state}. If you live in the EU,
            EEA or UK, you also keep the protection of the mandatory laws of
            your country and may bring claims in your local courts.
          </p>

          <h2>14. Changes</h2>
          <p>
            We may update these terms. We will post changes here with a new
            date, and if a change is significant we will ask you to accept it
            again before you keep using your account.
          </p>

          <h2>15. Contact</h2>
          <p>
            {COMPANY.name} — use our {contact}.
          </p>
        </div>

        <Link className={`${styles.btn} ${styles.btnPrimary}`} href="/">
          Back to home
        </Link>
      </div>
    </MarketingShell>
  );
}
