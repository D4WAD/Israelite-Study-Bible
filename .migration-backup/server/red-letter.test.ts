import assert from "node:assert/strict";
import test from "node:test";
import { getVerifiedRedLetterWordIndices } from "./red-letter-data";

function redWords(bookId: number, chapter: number, verse: number, text: string): string[] {
  const indices = getVerifiedRedLetterWordIndices(bookId, chapter, verse, text, text);
  const words = text.split(" ");
  return indices.map((index) => words[index]);
}

test("John 6:35 excludes the narrator introduction", () => {
  const text = "And Jesus said unto them, I am the bread of life: he that cometh to me shall never hunger; and he that believeth on me shall never thirst.";
  const words = redWords(42, 6, 35, text);

  assert.deepEqual(words.slice(0, 5), ["I", "am", "the", "bread", "of"]);
  assert.equal(words.includes("Jesus"), false);
  assert.equal(words.includes("said"), false);
});

test("Revelation 1:8 returns narration after Christ's words to normal text", () => {
  const text = "I am Alpha and Omega, the beginning and the ending, saith the Lord, which is, and which was, and which is to come, the Almighty.";
  const words = redWords(65, 1, 8, text);

  assert.deepEqual(words, ["I", "am", "Alpha", "and", "Omega,", "the", "beginning", "and", "the", "ending,"]);
  assert.equal(words.includes("saith"), false);
});

test("parenthetical sacred-name additions preserve canonical speech alignment", () => {
  const canonical = "I am Alpha and Omega, the beginning and the ending, saith the Lord, which is , and which was , and which is to come , the Almighty.";
  const display = "I am Alpha and Omega, the beginning and the ending, saith the Lord (Ahdawan), which is, and which was, and which is to come, the Almighty.";

  assert.deepEqual(
    getVerifiedRedLetterWordIndices(65, 1, 8, canonical, display),
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  );
});

test("unverified wording fails closed without red letters", () => {
  const altered = "Jesus said something not present in the verified source.";
  assert.deepEqual(getVerifiedRedLetterWordIndices(42, 6, 35, altered, altered), []);
});