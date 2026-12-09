import { afterEach, describe, expect, it, vi } from "vitest";
import { BUILD_SUPABASE_URL, hasStoredSession } from "./supabase";

/** Klíč musí sedět s tím, kam session ukládá supabase-js, jinak by appka přihlášeného brala za odhlášeného. */
describe("hasStoredSession", () => {
  afterEach(() => vi.unstubAllGlobals());

  const withStorage = (items: Record<string, string>) =>
    vi.stubGlobal("window", {
      localStorage: { getItem: (k: string) => items[k] ?? null },
    });

  it("najde session pod klíčem sb-<projekt>-auth-token", () => {
    const ref = new URL(BUILD_SUPABASE_URL).hostname.split(".")[0];
    withStorage({ [`sb-${ref}-auth-token`]: "{}" });
    expect(hasStoredSession()).toBe(true);
  });

  it("bez uložené session nebo bez okna je odhlášeno", () => {
    withStorage({});
    expect(hasStoredSession()).toBe(false);
    vi.unstubAllGlobals();
    expect(hasStoredSession()).toBe(false);
  });
});
