import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  advanceHint,
  buildHintCodes,
  hintKeyFromEvent,
  isHintCodeVisible,
  remainingHint,
} from "@/lib/link-hints";
import { closeLinkHints, useLinkHintsStore } from "@/lib/store/link-hints";

const HINT_SELECTOR = "a[href], [data-link-hint]";

type HintTarget = { el: HTMLElement; code: string };
type HintBadge = { code: string; left: number; top: number };

function isVisible(el: HTMLElement): boolean {
  if (el.closest("[data-link-hints]")) return false;
  if (el.closest('[inert], [aria-hidden="true"]')) return false;
  if (el.closest('[role="dialog"], [role="alertdialog"]')) return false;
  if (el.matches(":disabled, [aria-disabled='true']")) return false;

  const own = window.getComputedStyle(el);
  if (own.pointerEvents === "none") return false;

  let node: HTMLElement | null = el;
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      Number(style.opacity) === 0
    ) {
      return false;
    }
    node = node.parentElement;
  }

  const rect = el.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < window.innerHeight &&
    rect.left < window.innerWidth
  );
}

function collectTargets(): HintTarget[] {
  const elements = Array.from(
    document.querySelectorAll<HTMLElement>(HINT_SELECTOR),
  ).filter(isVisible);
  const codes = buildHintCodes(elements.length);
  return elements.map((el, index) => ({ el, code: codes[index] }));
}

export function LinkHints() {
  const active = useLinkHintsStore((s) => s.active);
  const [badges, setBadges] = useState<HintBadge[]>([]);
  const [typed, setTyped] = useState("");
  const targetsRef = useRef<HintTarget[]>([]);
  const typedRef = useRef("");
  const frameRef = useRef<number | null>(null);
  const emptyToastRef = useRef(false);

  const reposition = useCallback(() => {
    if (frameRef.current !== null) return;
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      const next: HintBadge[] = [];
      for (const target of targetsRef.current) {
        if (!target.el.isConnected) continue;
        const rect = target.el.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) continue;
        next.push({
          code: target.code,
          left: Math.min(Math.max(rect.left + 2, 4), window.innerWidth - 24),
          top: Math.min(Math.max(rect.top + 2, 4), window.innerHeight - 20),
        });
      }
      setBadges(next);
    });
  }, []);

  useEffect(() => {
    if (!active) return;

    const targets = collectTargets();
    targetsRef.current = targets;
    typedRef.current = "";
    setTyped("");

    if (targets.length === 0) {
      if (!emptyToastRef.current) {
        emptyToastRef.current = true;
        toast("No links to hint on this screen");
      }
      closeLinkHints();
      return;
    }
    emptyToastRef.current = false;

    reposition();
    const onViewportChange = () => reposition();
    window.addEventListener("scroll", onViewportChange, true);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("blur", closeLinkHints);

    return () => {
      window.removeEventListener("scroll", onViewportChange, true);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("blur", closeLinkHints);
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      targetsRef.current = [];
      setBadges([]);
    };
  }, [active, reposition]);

  useEffect(() => {
    if (!active) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) {
        closeLinkHints();
        return;
      }
      if (e.repeat) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeLinkHints();
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        e.stopPropagation();
        const next = typedRef.current.slice(0, -1);
        typedRef.current = next;
        setTyped(next);
        return;
      }

      const key = hintKeyFromEvent(e.key);
      if (!key) {
        if (
          e.key.startsWith("Arrow") ||
          e.key === "PageUp" ||
          e.key === "PageDown" ||
          e.key === "Home" ||
          e.key === "End"
        ) {
          return;
        }
        closeLinkHints();
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const codes = targetsRef.current.map((target) => target.code);
      const result = advanceHint(codes, typedRef.current, key);
      if (result.invalid) {
        typedRef.current = "";
        setTyped("");
        return;
      }

      typedRef.current = result.typed;
      setTyped(result.typed);
      if (!result.complete) return;

      const target = targetsRef.current.find(
        (candidate) => candidate.code === result.complete,
      );
      closeLinkHints();
      target?.el.click();
    };

    const onPointerDown = () => closeLinkHints();
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [active]);

  if (!active) return null;

  return createPortal(
    <div
      data-link-hints
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] select-none"
    >
      {badges
        .filter((badge) => isHintCodeVisible(badge.code, typed))
        .map((badge) => (
          <span
            key={badge.code}
            style={{ left: badge.left, top: badge.top }}
            className="absolute flex h-[17px] min-w-[17px] items-center justify-center rounded-[4px] bg-acc1 px-1 font-mono text-[10.5px] font-bold leading-none text-white shadow-[0_2px_8px_rgba(0,0,0,0.5)] ring-1 ring-black/25"
          >
            {remainingHint(badge.code, typed)}
          </span>
        ))}
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-black/75 px-3 py-1.5 text-[11px] font-medium text-white/90 shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur">
        {typed ? (
          <span className="font-mono text-white">{typed.toUpperCase()}</span>
        ) : null}
        <span>{typed ? "Type the next letter" : "Type a hint"}</span>
        <span className="text-white/40">·</span>
        <span className="text-white/60">Esc to cancel</span>
      </div>
    </div>,
    document.body,
  );
}
