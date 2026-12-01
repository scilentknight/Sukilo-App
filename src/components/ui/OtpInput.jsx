"use client";

import { useRef, useImperativeHandle } from "react";

/**
 * Six separate boxes for entering a one-time code.
 *
 * Props:
 *  - value:    string of digits (controlled)
 *  - onChange: (nextValue: string) => void
 *  - disabled: boolean
 *  - length:   number of boxes (default 6)
 *  - ref:      exposes .focus() so the parent can focus the next empty box
 */
export default function OtpInput({
  value,
  onChange,
  disabled = false,
  length = 6,
  ref,
}) {
  const boxes = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  function focusAt(index) {
    const i = Math.max(0, Math.min(length - 1, index));
    boxes.current[i]?.focus();
  }

  useImperativeHandle(
    ref,
    () => ({ focus: () => focusAt(value.length) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value, length],
  );

  function handleChange(i, e) {
    const incoming = e.target.value.replace(/\D/g, "");
    if (!incoming) return; // deletions are handled in onKeyDown

    // Never leave gaps: write at the first empty slot at most
    const start = Math.min(i, value.length);
    const next = value.split("");
    incoming.split("").forEach((d, k) => {
      if (start + k < length) next[start + k] = d;
    });

    onChange(next.join("").slice(0, length));
    focusAt(start + incoming.length);
  }

  function handleKeyDown(i, e) {
    if (e.key === "Backspace") {
      e.preventDefault();
      const target = digits[i] ? i : i - 1;
      if (target < 0) return;
      onChange(value.slice(0, target) + value.slice(target + 1));
      focusAt(target);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAt(i + 1);
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    focusAt(pasted.length);
  }

  return (
    <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1} of ${length}`}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          className="h-14 w-full min-w-0 max-w-[3.5rem] flex-1 rounded-lg border border-ink-200 text-center font-mono text-2xl font-bold text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50"
        />
      ))}
    </div>
  );
}
