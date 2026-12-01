import { describe, expect, it } from "vitest";
import {
  resolveShortcut,
  type KeyInput,
  type ShortcutContext,
} from "@/lib/shortcut-keys";

const ctx = (over: Partial<ShortcutContext> = {}): ShortcutContext => ({
  editable: false,
  interactive: false,
  dialogOpen: false,
  ...over,
});

const key = (key: string, over: Partial<KeyInput> = {}): KeyInput => ({
  key,
  ...over,
});

describe("resolveShortcut", () => {
  it("maps Space to play/pause, but not over an interactive control", () => {
    expect(resolveShortcut(key(" "), ctx())).toBe("toggle-play");
    expect(resolveShortcut(key(" ", { code: "Space" }), ctx())).toBe(
      "toggle-play",
    );
    expect(resolveShortcut(key(" "), ctx({ interactive: true }))).toBeNull();
  });

  it("maps transport letters", () => {
    expect(resolveShortcut(key("m"), ctx())).toBe("mute");
    expect(resolveShortcut(key("S"), ctx())).toBe("shuffle");
    expect(resolveShortcut(key("r"), ctx())).toBe("repeat");
    expect(resolveShortcut(key("f"), ctx())).toBe("hints");
    expect(resolveShortcut(key("q"), ctx())).toBe("queue");
  });

  it("seeks and adjusts volume with arrows unless a control owns them", () => {
    expect(resolveShortcut(key("ArrowLeft"), ctx())).toBe("seek-back");
    expect(resolveShortcut(key("ArrowRight"), ctx())).toBe("seek-forward");
    expect(resolveShortcut(key("ArrowUp"), ctx())).toBe("volume-up");
    expect(resolveShortcut(key("ArrowDown"), ctx())).toBe("volume-down");

    const onControl = ctx({ interactive: true });
    expect(resolveShortcut(key("ArrowLeft"), onControl)).toBeNull();
    expect(resolveShortcut(key("ArrowUp"), onControl)).toBeNull();
  });

  it("skips tracks with Shift+Arrows even on a control", () => {
    const onControl = ctx({ interactive: true });
    expect(
      resolveShortcut(key("ArrowLeft", { shiftKey: true }), onControl),
    ).toBe("prev");
    expect(
      resolveShortcut(key("ArrowRight", { shiftKey: true }), onControl),
    ).toBe("next");
    expect(
      resolveShortcut(key("F", { shiftKey: true }), ctx()),
    ).toBe("fullscreen");
  });

  it("maps modifier chords for search and navigation", () => {
    const mac = key("k", { metaKey: true });
    const win = key("K", { ctrlKey: true });
    expect(resolveShortcut(mac, ctx())).toBe("search");
    expect(resolveShortcut(win, ctx())).toBe("search");
    expect(resolveShortcut(key("f", { metaKey: true }), ctx())).toBe("search");
    expect(resolveShortcut(key("l", { metaKey: true }), ctx())).toBe(
      "volume-dialog",
    );

    expect(resolveShortcut(key("1", { metaKey: true }), ctx())).toBe("nav-home");
    expect(resolveShortcut(key("2", { metaKey: true }), ctx())).toBe(
      "nav-explore",
    );
    expect(resolveShortcut(key("3", { metaKey: true }), ctx())).toBe(
      "nav-search",
    );
    expect(resolveShortcut(key("4", { metaKey: true }), ctx())).toBe(
      "nav-library",
    );
  });

  it("opens the cheat sheet on ? and ignores unknown chords", () => {
    expect(resolveShortcut(key("?", { shiftKey: true }), ctx())).toBe("help");
    expect(resolveShortcut(key("Shift", { shiftKey: true }), ctx())).toBeNull();
    expect(resolveShortcut(key("x"), ctx())).toBeNull();
    expect(resolveShortcut(key("F12"), ctx())).toBeNull();
  });

  it("never hijacks typing, dialogs, or Alt combinations", () => {
    expect(resolveShortcut(key("m"), ctx({ editable: true }))).toBeNull();
    expect(resolveShortcut(key(" "), ctx({ dialogOpen: true }))).toBeNull();
    expect(resolveShortcut(key("m", { altKey: true }), ctx())).toBeNull();
    expect(
      resolveShortcut(key("ArrowLeft", { metaKey: true }), ctx()),
    ).toBeNull();
  });
});
