import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { usePlaybackStore, currentTrack } from "@/lib/store/playback";
import { useFullscreenStore } from "@/lib/store/fullscreen";
import { openLinkHints } from "@/lib/store/link-hints";
import { useQueuePanelStore } from "@/lib/store/queue-panel";
import { openShortcuts } from "@/lib/store/shortcuts-dialog";
import { openVolumeDialog } from "@/lib/store/volume-dialog";
import { IS_MAC } from "@/lib/platform";
import {
  resolveShortcut,
  SEEK_STEP_SECONDS,
  VOLUME_STEP,
  type ShortcutAction,
} from "@/lib/shortcut-keys";

export {
  resolveShortcut,
  SEEK_STEP_SECONDS,
  VOLUME_STEP,
  type ShortcutAction,
  type KeyInput,
  type ShortcutContext,
} from "@/lib/shortcut-keys";

type NavigateFn = ReturnType<typeof useNavigate>;

/** Execute a resolved action against the stores / router. */
export function runShortcut(action: ShortcutAction, navigate: NavigateFn): void {
  const playback = usePlaybackStore.getState();
  switch (action) {
    case "toggle-play":
      playback.toggle();
      break;
    case "seek-back":
      playback.seek(Math.max(0, playback.position - SEEK_STEP_SECONDS));
      break;
    case "seek-forward": {
      const target = playback.position + SEEK_STEP_SECONDS;
      playback.seek(
        playback.duration > 0 ? Math.min(playback.duration, target) : target,
      );
      break;
    }
    case "prev":
      playback.prev();
      break;
    case "next":
      playback.next();
      break;
    case "volume-up":
      playback.setVolume(Math.min(1, playback.volume + VOLUME_STEP));
      break;
    case "volume-down":
      playback.setVolume(Math.max(0, playback.volume - VOLUME_STEP));
      break;
    case "volume-dialog":
      openVolumeDialog();
      break;
    case "mute":
      playback.toggleMute();
      break;
    case "shuffle":
      playback.setShuffle(!playback.shuffle);
      break;
    case "repeat":
      playback.cycleRepeat();
      break;
    case "fullscreen": {
      const fullscreen = useFullscreenStore.getState();
      // Don't arm the view while the queue is empty: it would pop open
      // the moment the next track loads.
      if (!fullscreen.open && !currentTrack(playback)) return;
      fullscreen.setOpen(!fullscreen.open);
      break;
    }
    case "hints":
      openLinkHints();
      break;
    case "queue":
      useQueuePanelStore.getState().toggle();
      break;
    case "search":
      void navigate({ to: "/search" });
      break;
    case "nav-home":
      void navigate({ to: "/" });
      break;
    case "nav-explore":
      void navigate({ to: "/explore" });
      break;
    case "nav-search":
      void navigate({ to: "/search" });
      break;
    case "nav-library":
      void navigate({ to: "/library" });
      break;
    case "help":
      openShortcuts();
      break;
  }
}

export function isEditableTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (el.isContentEditable) return true;
  return false;
}

/**
 * Focused things that own the arrow keys themselves — a list row, slider,
 * menu item, link or button. Plain letters still work when one is focused
 * (so `M` mutes right after clicking a track), but arrows defer to it.
 */
function isInteractiveTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return !!el.closest(
    "button, a, [role='button'], [role='slider'], [role='option'], [role='menuitem'], [tabindex]",
  );
}

function hasOpenDialog(): boolean {
  return !!document.querySelector(
    '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]',
  );
}

/**
 * Window-wide shortcut listener. Mounted once in `AppShell`; the sidebar's
 * `Cmd/Ctrl+B` and Radix's `Escape` handling stay with their components.
 */
export function useGlobalShortcuts(): void {
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const action = resolveShortcut(e, {
        editable: isEditableTarget(e.target),
        interactive: isInteractiveTarget(e.target),
        dialogOpen: hasOpenDialog(),
      });
      if (!action) return;
      e.preventDefault();
      runShortcut(action, navigate);
    };

    // On window blur (e.g. Alt+Tab away) drop focus from whatever control
    // was last clicked, so returning to the app doesn't leave a "ghost"
    // focused button that Space/Enter would re-trigger.
    const onWindowBlur = () => {
      const el = document.activeElement as HTMLElement | null;
      if (el && !isEditableTarget(el)) el.blur?.();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [navigate]);
}

/* ------------------------------------------------------------------ */
/* Display registry for the cheat sheet                                */
/* ------------------------------------------------------------------ */

const MOD = IS_MAC ? "⌘" : "Ctrl";

export type ShortcutEntry = { keys: string[]; label: string };
export type ShortcutGroup = { title: string; entries: ShortcutEntry[] };

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: "Playback",
    entries: [
      { keys: ["Space"], label: "Play or pause" },
      { keys: ["←", "→"], label: "Seek back / forward 5s" },
      { keys: ["Shift + ←", "Shift + →"], label: "Previous / next track" },
      { keys: ["↑", "↓"], label: "Volume up / down" },
      { keys: [`${MOD} L`], label: "Open volume control" },
      { keys: ["M"], label: "Mute" },
      { keys: ["S"], label: "Shuffle" },
      { keys: ["R"], label: "Cycle repeat" },
      { keys: ["Shift + F"], label: "Full-screen now playing" },
      { keys: ["Q"], label: "Queue" },
    ],
  },
  {
    title: "Navigation",
    entries: [
      { keys: [`${MOD} K`, `${MOD} F`], label: "Search" },
      {
        keys: [`${MOD} 1`, "…", `${MOD} 4`],
        label: "Home · Explore · Search · Library",
      },
      { keys: [`${MOD} B`], label: "Toggle sidebar" },
      { keys: ["F"], label: "Link hints" },
    ],
  },
  {
    title: "General",
    entries: [
      { keys: ["?"], label: "Show this cheat sheet" },
      { keys: ["Esc"], label: "Close / go back" },
    ],
  },
];
