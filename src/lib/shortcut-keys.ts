export const SEEK_STEP_SECONDS = 5;
export const VOLUME_STEP = 0.05;

/** Every action a global chord can resolve to. */
export type ShortcutAction =
  | "toggle-play"
  | "seek-back"
  | "seek-forward"
  | "prev"
  | "next"
  | "volume-up"
  | "volume-down"
  | "volume-dialog"
  | "mute"
  | "shuffle"
  | "repeat"
  | "fullscreen"
  | "hints"
  | "queue"
  | "search"
  | "nav-home"
  | "nav-explore"
  | "nav-search"
  | "nav-library"
  | "help";

/** The bits of a keyboard event the resolver needs (also lets tests
 *  pass a plain object instead of a DOM event). */
export type KeyInput = {
  key: string;
  code?: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
};

export type ShortcutContext = {
  /** Focus is in a text field / contenteditable — never hijack typing. */
  editable: boolean;
  /** Focus is on a control that owns the arrow keys (list, slider, link). */
  interactive: boolean;
  /** A modal dialog is up — only its own controls should act. */
  dialogOpen: boolean;
};

/**
 * Map a keydown to an action, or `null` when the key should pass through.
 * Kept pure (no DOM/store imports) so the chord table can be unit-tested.
 */
export function resolveShortcut(
  e: KeyInput,
  ctx: ShortcutContext,
): ShortcutAction | null {
  if (ctx.editable || ctx.dialogOpen || e.altKey) return null;

  const mod = !!(e.metaKey || e.ctrlKey);
  const shift = !!e.shiftKey;
  const key = e.key;

  if (mod) {
    switch (key.toLowerCase()) {
      case "k":
      case "f":
        return "search";
      case "l":
        return "volume-dialog";
      case "1":
        return "nav-home";
      case "2":
        return "nav-explore";
      case "3":
        return "nav-search";
      case "4":
        return "nav-library";
      default:
        return null;
    }
  }

  // Shift-only chords. Arrows stay available on controls because native
  // controls don't bind Shift+Arrow; everything else (notably `?`) is
  // handled before the plain-letter table.
  if (shift) {
    if (key === "?") return "help";
    if (key.toLowerCase() === "f") return "fullscreen";
    if (key === "ArrowLeft") return "prev";
    if (key === "ArrowRight") return "next";
    return null;
  }

  switch (key) {
    case "ArrowLeft":
      return ctx.interactive ? null : "seek-back";
    case "ArrowRight":
      return ctx.interactive ? null : "seek-forward";
    case "ArrowUp":
      return ctx.interactive ? null : "volume-up";
    case "ArrowDown":
      return ctx.interactive ? null : "volume-down";
    case " ":
    case "Spacebar":
      return ctx.interactive ? null : "toggle-play";
  }

  if (e.code === "Space") {
    return ctx.interactive ? null : "toggle-play";
  }

  switch (key.toLowerCase()) {
    case "m":
      return "mute";
    case "s":
      return "shuffle";
    case "r":
      return "repeat";
    case "f":
      return "hints";
    case "q":
      return "queue";
    default:
      return null;
  }
}
