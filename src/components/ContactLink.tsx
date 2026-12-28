"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

interface ContactLinkProps {
  label: string;
  link?: string;
  icon?: React.ReactNode;
  className?: string;
  copiable?: boolean;
  copyText?: string;
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (window.isSecureContext && navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const previousFocus = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.readOnly = true;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);

  try {
    textarea.select();
    return document.execCommand("copy");
  } finally {
    textarea.remove();
    if (previousFocus instanceof HTMLElement)
      previousFocus.focus({ preventScroll: true });
  }
}

export function ContactLink({
  label,
  link,
  icon,
  className,
  copiable = false,
  copyText,
}: ContactLinkProps) {
  const [copyFeedback, setCopyFeedback] = useState("");
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    let copied: boolean;
    try {
      copied = await copyToClipboard(copyText ?? label);
    } catch {
      copied = false;
    }

    setCopyFeedback(copied ? "Copied!" : "Failed!");
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyFeedback(""), 2000);
  };

  const linkClassName = cn(
    "outline-0 outline-offset-0 bg-muted hover:bg-accent inline-flex shrink-0 items-center gap-1 rounded-full p-2 sm:has-[[data-slot='icon']]:pr-3.5 focus-visible:outline-3 transition-[background-color,outline-width]",
    className,
  );
  const decorativeIcon = icon && (
    <span data-slot="icon" aria-hidden="true" className="shrink-0">
      {icon}
    </span>
  );

  return copiable ? (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`複製 ${label}`}
        className={linkClassName}
      >
        {decorativeIcon}
        <span aria-hidden="true" className="hidden sm:grid">
          {["", "Copied!", "Failed!"].map((feedback) => {
            const active = copyFeedback === feedback;
            const text = feedback || label;

            return (
              <span
                key={feedback}
                data-label={active ? undefined : text}
                className={cn(
                  "col-start-1 row-start-1 justify-self-start whitespace-nowrap motion-safe:transition-[opacity,scale,filter]",
                  active
                    ? "scale-100 opacity-100 blur-none motion-safe:duration-200"
                    : "scale-75 opacity-0 blur-[3px] before:content-[attr(data-label)] motion-safe:duration-200",
                )}
              >
                {active ? text : null}
              </span>
            );
          })}
        </span>
      </button>
      <span role="status" className="sr-only select-none">
        {copyFeedback}
      </span>
    </>
  ) : (
    <a href={link} className={linkClassName} target="_blank">
      {decorativeIcon}
      <span className="hidden sm:block">{label}</span>
    </a>
  );
}
