import * as readline from "readline/promises";

export const createReadlineInterface = (
  readlineModule: Pick<typeof readline, "createInterface">,
): readline.Interface => {
  return readlineModule.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
};

export const isInteger = (input: unknown): boolean => {
  return Number.isInteger(input);
};
