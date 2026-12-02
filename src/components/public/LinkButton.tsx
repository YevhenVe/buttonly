"use client";

import { useState, type MouseEvent } from "react";
import { LiquidGlass } from "simple-liquid-glass";
import { faviconUrlFromLink } from "@/lib/icons";
import { safeHref } from "@/lib/validation";
import styles from "./PublicPage.module.css";

/** Liquid glass material for a link button (simple-liquid-glass). */
export interface LinkButtonGlass {
  /** Button surface color as an rgba() string. */
  surfaceColor: string;
  /** Backdrop blur in px. */
  blur: number;
  /** Corner radius in px. */
  radius: number;
}

function LinkIconFallback() {
  return (
    <svg
      className={styles.linkIconFallback}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

export function LinkButton({
  label,
  url,
  iconUrl,
  is18Plus = false,
  preview = false,
  glass,
}: {
  label: string;
  url: string;
  iconUrl?: string | null;
  is18Plus?: boolean;
  preview?: boolean;
  glass?: LinkButtonGlass;
}) {
  // Never trust stored URLs: only http(s) may become a link or an icon.
  const href = safeHref(url);
  const resolved = safeHref(iconUrl) ?? faviconUrlFromLink(url);
  const [failed, setFailed] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  const openLink = () => {
    if (preview || !href) return;
    window.open(href, "_blank", "noopener,noreferrer");
    setShowWarning(false);
  };

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!href) {
      e.preventDefault();
      return;
    }
    if (!is18Plus) return;
    e.preventDefault();
    if (preview) {
      setShowWarning(true);
      return;
    }
    setShowWarning(true);
  };

  const anchor = (
    <a
      className={`${styles.linkButton} ${is18Plus ? styles.linkButtonAdult : ""} ${glass ? styles.linkButtonGlass : ""}`}
      href={href ?? undefined}
      aria-disabled={href ? undefined : true}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
    >
      {resolved && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={styles.linkIcon}
          src={resolved}
          alt=""
          width={22}
          height={22}
          onError={() => setFailed(true)}
        />
      ) : (
        <LinkIconFallback />
      )}
      <span className={styles.linkLabel}>{label}</span>
      {is18Plus ? (
        <span className={styles.linkAdultBadge} title="18+ content">
          18+
        </span>
      ) : null}
    </a>
  );

  return (
    <>
      {glass ? (
        <LiquidGlass
          className={styles.liquidGlass}
          radius={glass.radius}
          glassColor={glass.surfaceColor}
          blur={glass.blur}
        >
          {anchor}
        </LiquidGlass>
      ) : (
        anchor
      )}

      {showWarning ? (
        <div
          className={styles.linkAgeBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="link-age-title"
        >
          <div className={styles.linkAgeCard}>
            <p className={styles.ageTag}>18+</p>
            <h2 id="link-age-title" className={styles.linkAgeTitle}>
              Adult link warning
            </h2>
            <p className={styles.linkAgeText}>
              <strong>{label}</strong> is marked as 18+. You must be at least 18
              years old to continue.
            </p>
            <div className={styles.linkAgeActions}>
              {preview ? (
                <button
                  type="button"
                  className={styles.ageEnter}
                  onClick={() => setShowWarning(false)}
                >
                  Got it (preview)
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.ageEnter}
                  onClick={openLink}
                >
                  I am 18+ - Open link
                </button>
              )}
              <button
                type="button"
                className={styles.linkAgeCancel}
                onClick={() => setShowWarning(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
