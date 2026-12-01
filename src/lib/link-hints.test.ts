import { describe, expect, it } from "vitest";
import {
  advanceHint,
  buildHintCodes,
  hintCode,
  hintCodeLength,
  hintKeyFromEvent,
  isHintCodeVisible,
  remainingHint,
} from "@/lib/link-hints";

describe("link hints", () => {
  it("builds unique two-letter codes in DOM order", () => {
    const codes = buildHintCodes(30);
    expect(codes).toHaveLength(30);
    expect(new Set(codes).size).toBe(30);
    expect(codes[0]).toBe("aa");
    expect(codes[1]).toBe("sa");
    expect(codes[2]).toBe("da");
    expect(codes[25]).toBe("ma");
    expect(codes[26]).toBe("as");
    codes.forEach((code) => expect(code).toHaveLength(2));
  });

  it("falls back to longer codes only when two letters run out", () => {
    expect(hintCodeLength(676)).toBe(2);
    expect(hintCodeLength(677)).toBe(3);
    expect(hintCode(676, 3)).toHaveLength(3);
    expect(buildHintCodes(5, "ab")).toEqual([
      "aaa",
      "baa",
      "aba",
      "bba",
      "aab",
    ]);
  });

  it("advances through prefixes and completes on the full code", () => {
    const codes = ["aa", "as", "ba"];
    expect(advanceHint(codes, "", "a")).toEqual({
      typed: "a",
      complete: null,
      invalid: false,
    });
    expect(advanceHint(codes, "a", "s")).toEqual({
      typed: "as",
      complete: "as",
      invalid: false,
    });
    expect(advanceHint(["aa"], "", "a")).toEqual({
      typed: "a",
      complete: null,
      invalid: false,
    });
    expect(advanceHint(["aa"], "a", "a")).toEqual({
      typed: "aa",
      complete: "aa",
      invalid: false,
    });
  });

  it("reports invalid prefixes without consuming the typed input", () => {
    expect(advanceHint(["aa", "as"], "a", "x")).toEqual({
      typed: "a",
      complete: null,
      invalid: true,
    });
    expect(advanceHint([], "", "a").invalid).toBe(true);
  });

  it("filters labels and trims the typed prefix", () => {
    expect(isHintCodeVisible("as", "a")).toBe(true);
    expect(isHintCodeVisible("as", "s")).toBe(false);
    expect(remainingHint("as", "")).toBe("as");
    expect(remainingHint("as", "a")).toBe("s");
    expect(remainingHint("as", "as")).toBe("");
  });

  it("accepts single latin letters only", () => {
    expect(hintKeyFromEvent("A")).toBe("a");
    expect(hintKeyFromEvent("s")).toBe("s");
    expect(hintKeyFromEvent("Shift")).toBeNull();
    expect(hintKeyFromEvent("?")).toBeNull();
    expect(hintKeyFromEvent("1")).toBeNull();
  });
});
