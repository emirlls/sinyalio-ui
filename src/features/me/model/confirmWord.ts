/** Whether a typed confirmation is the expected word, ignoring case by the language's rules (Turkish i/İ). */
export const matchesWord = (value: string, word: string, language: string) =>
  value.trim().toLocaleUpperCase(language) === word.toLocaleUpperCase(language);
