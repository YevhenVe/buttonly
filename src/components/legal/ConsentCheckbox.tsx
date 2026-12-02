import Link from "next/link";
import { MIN_AGE } from "@/lib/legal";
import styles from "@/app/auth.module.css";

/** "Terms of Service and Privacy Policy" links, opened in a new tab. */
export function LegalLinks() {
  return (
    <>
      <Link href="/terms" target="_blank">
        Terms of Service
      </Link>{" "}
      and{" "}
      <Link href="/privacy" target="_blank">
        Privacy Policy
      </Link>
    </>
  );
}

/** Required agreement before any account or page is created. */
export function ConsentCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={styles.consent}>
      <input
        type="checkbox"
        required
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        I am at least {MIN_AGE} years old and agree to the <LegalLinks />,
        including the processing of my personal data.
      </span>
    </label>
  );
}
