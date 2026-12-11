import type * as readline from "readline/promises";
import { describe, expect, test, vi } from "vitest";
import { createReadlineInterface } from "./index.ts";

describe("createReadlineInterface", () => {
  test("標準入力・標準出力を指定して createInterface を呼び出す", () => {
    const createInterface = vi.fn(() => ({}) as readline.Interface);

    createReadlineInterface({ createInterface });

    expect(createInterface).toHaveBeenCalledOnce();
    expect(createInterface).toHaveBeenCalledWith({
      input: process.stdin,
      output: process.stdout,
    });
  });

  test("createInterface が返した readline interface をそのまま返す", () => {
    const rl = {} as readline.Interface;
    const createInterface = vi.fn(() => rl);

    expect(createReadlineInterface({ createInterface })).toBe(rl);
  });
});
