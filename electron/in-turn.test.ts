import { describe, expect, it } from "vitest";

import { inTurn } from "./in-turn";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("inTurn", () => {
  it("runs one at a time per key, in the order asked", async () => {
    const log: string[] = [];
    const job = (name: string, ms: number) => async () => {
      log.push(`${name} starts`);
      await wait(ms);
      log.push(`${name} ends`);
      return name;
    };

    expect(await Promise.all([inTurn("a", job("first", 15)), inTurn("a", job("second", 0))])).toEqual(["first", "second"]);
    expect(log).toEqual(["first starts", "first ends", "second starts", "second ends"]);
  });

  it("doesn't hold up another key", async () => {
    let release = () => {};
    const held = inTurn("a", () => new Promise<void>((resolve) => (release = resolve)));

    expect(await inTurn("b", async () => "done")).toBe("done");
    release();
    await held;
  });

  it("goes on after a failure, which only its own caller sees", async () => {
    const failing = inTurn("a", async () => {
      throw new Error("no");
    });
    const next = inTurn("a", async () => "next");

    await expect(failing).rejects.toThrow("no");
    expect(await next).toBe("next");
  });
});
