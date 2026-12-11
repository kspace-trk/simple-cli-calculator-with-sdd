import type * as readline from "readline/promises";
import { afterEach, describe, expect, test, vi } from "vitest";
import { calculateSum, createReadlineInterface, getValidNumber, isInteger, isWithinRange, main, validateInput } from "./index.ts";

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

describe("isInteger", () => {
  test.each([1, 0, -5, 100, 999])("整数 %s の場合は true を返す", (input) => {
    expect(isInteger(input)).toBe(true);
  });

  test.each([1.5, -2.3, NaN, Infinity, -Infinity])("整数以外の数値 %s の場合は false を返す", (input) => {
    expect(isInteger(input)).toBe(false);
  });

  test.each<{ label: string; input: unknown }>([
    { label: "数字の文字列 \"1\"", input: "1" },
    { label: "空文字", input: "" },
    { label: "null", input: null },
    { label: "undefined", input: undefined },
    { label: "オブジェクト", input: {} },
    { label: "配列", input: [] },
    { label: "真偽値", input: true },
  ])("数値以外（$label）の場合は false を返す", ({ input }) => {
    expect(isInteger(input)).toBe(false);
  });
});

describe("isWithinRange", () => {
  test.each([
    { num: 5, min: 1, max: 10 },
    { num: 1, min: 1, max: 10 },
    { num: 10, min: 1, max: 10 },
    { num: 1, min: 1, max: 999 },
    { num: 999, min: 1, max: 999 },
    { num: 0, min: -5, max: 5 },
    { num: 5.5, min: 1, max: 10 },
    { num: 3, min: 3, max: 3 },
  ])("$num が $min ~ $max の範囲内の場合は true を返す", (args) => {
    expect(isWithinRange(args)).toBe(true);
  });

  test.each([
    { num: 0, min: 1, max: 10 },
    { num: 11, min: 1, max: 10 },
    { num: 0, min: 1, max: 999 },
    { num: 1000, min: 1, max: 999 },
    { num: -6, min: -5, max: 5 },
    { num: 10.1, min: 1, max: 10 },
    { num: NaN, min: 1, max: 10 },
  ])("$num が $min ~ $max の範囲外の場合は false を返す", (args) => {
    expect(isWithinRange(args)).toBe(false);
  });
});

describe("validateInput", () => {
  test.each(["1", "500", "999"])("1 ~ 999 の整数 %j の場合は isValid: true を返す", (input) => {
    expect(validateInput(input)).toEqual({ isValid: true, message: "" });
  });

  test.each(["", " ", "   ", "\t"])("空（空白のみを含む） %j の場合は「値を入力してください。」を返す", (input) => {
    expect(validateInput(input)).toEqual({ isValid: false, message: "値を入力してください。" });
  });

  test.each(["1.5", "abc", "1a", "Infinity"])("整数以外 %j の場合は「1 ~ 999 の整数を入力してください。」を返す", (input) => {
    expect(validateInput(input)).toEqual({ isValid: false, message: "1 ~ 999 の整数を入力してください。" });
  });

  test.each(["0", "1000", "-1"])("範囲外の整数 %j の場合は「1 ~ 999 の整数を入力してください。」を返す", (input) => {
    expect(validateInput(input)).toEqual({ isValid: false, message: "1 ~ 999 の整数を入力してください。" });
  });
});

describe("getValidNumber", () => {
  const prompt = "一つ目の数字を入力してください......";

  /** 渡した入力を順番に返す readline のモックを作成する */
  const createReadlineMock = (inputs: string[]) => {
    const question = vi.fn<(query: string) => Promise<string>>();
    for (const input of inputs) {
      question.mockResolvedValueOnce(input);
    }
    return { question };
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("最初の入力が正常な場合は、その値を number で返す", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const readline = createReadlineMock(["42"]);

    await expect(getValidNumber({ readline, prompt })).resolves.toBe(42);
    expect(readline.question).toHaveBeenCalledExactlyOnceWith(prompt);
    expect(log).not.toHaveBeenCalled();
  });

  test("異常な入力の場合はエラーメッセージを表示し、正常な値が入力されるまで再入力を受け付ける", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const readline = createReadlineMock(["", "abc", "1000", "500"]);

    await expect(getValidNumber({ readline, prompt })).resolves.toBe(500);
    expect(readline.question).toHaveBeenCalledTimes(4);
    for (const call of readline.question.mock.calls) {
      expect(call).toEqual([prompt]);
    }
    expect(log.mock.calls).toEqual([
      ["値を入力してください。"],
      ["1 ~ 999 の整数を入力してください。"],
      ["1 ~ 999 の整数を入力してください。"],
    ]);
  });
});

describe("calculateSum", () => {
  test.each([
    { num1: 1, num2: 2, expected: 3 },
    { num1: 100, num2: 200, expected: 300 },
    { num1: 1, num2: 1, expected: 2 },
    { num1: 999, num2: 999, expected: 1998 },
    { num1: 1, num2: 999, expected: 1000 },
    { num1: -5, num2: 10, expected: 5 },
    { num1: 0, num2: 0, expected: 0 },
  ])("$num1 + $num2 の場合は $expected を返す", ({ num1, num2, expected }) => {
    expect(calculateSum({ num1, num2 })).toBe(expected);
  });
});

describe("main", () => {
  const firstPrompt = "一つ目の数字を入力してください......";
  const secondPrompt = "二つ目の数字を入力してください......";

  /** 渡した入力を順番に返す readline interface と、それを返す readline モジュールのモックを作成する */
  const createReadlineModuleMock = (inputs: string[]) => {
    const question = vi.fn<(query: string) => Promise<string>>();
    for (const input of inputs) {
      question.mockResolvedValueOnce(input);
    }
    const close = vi.fn();
    const createInterface = vi.fn(() => ({ question, close }) as unknown as readline.Interface);
    return { readlineModule: { createInterface }, question, close };
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("2 つの数字を受け付けて、「合計値は: N です！」を表示する", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const { readlineModule, question, close } = createReadlineModuleMock(["3", "4"]);

    await main(readlineModule);

    expect(question.mock.calls).toEqual([[firstPrompt], [secondPrompt]]);
    expect(log.mock.calls).toEqual([["合計値は: 7 です！"]]);
    expect(close).toHaveBeenCalledOnce();
  });

  test("異常な入力の場合はエラーメッセージを表示し、それぞれ正常な値が入力されるまで再入力を受け付ける", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const { readlineModule, question, close } = createReadlineModuleMock(["", "999", "0", "1.5", "1"]);

    await main(readlineModule);

    expect(question.mock.calls).toEqual([
      [firstPrompt],
      [firstPrompt],
      [secondPrompt],
      [secondPrompt],
      [secondPrompt],
    ]);
    expect(log.mock.calls).toEqual([
      ["値を入力してください。"],
      ["1 ~ 999 の整数を入力してください。"],
      ["1 ~ 999 の整数を入力してください。"],
      ["合計値は: 1000 です！"],
    ]);
    expect(close).toHaveBeenCalledOnce();
  });

  test("入力の受け付け中に例外が発生した場合も readline interface を close する", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const { readlineModule, question, close } = createReadlineModuleMock(["3"]);
    question.mockRejectedValueOnce(new Error("readline was closed"));

    await expect(main(readlineModule)).rejects.toThrow("readline was closed");
    expect(close).toHaveBeenCalledOnce();
  });
});
