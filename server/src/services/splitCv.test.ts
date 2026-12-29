import { describe, expect, it } from "vitest";
import { splitCv } from "./splitCv.js";

const texts = (cv: string) => splitCv(cv).map((piece) => piece.text);

describe("splitCv", () => {
  it("makes every line a piece, numbered from 1", () => {
    expect(splitCv("Experience\nFrontend Developer, Sombrello")).toEqual([
      { id: 1, text: "Experience" },
      { id: 2, text: "Frontend Developer, Sombrello" },
    ]);
  });

  it("skips blank lines without skipping a number", () => {
    expect(splitCv("Experience\n\n   \nEducation")).toEqual([
      { id: 1, text: "Experience" },
      { id: 2, text: "Education" },
    ]);
  });

  it("removes the bullet mark", () => {
    expect(texts("- React\n• Redux\n* Node.js")).toEqual([
      "React",
      "Redux",
      "Node.js",
    ]);
  });

  it("joins a bullet that wraps onto the next line", () => {
    expect(
      texts(
        "- Built the board in React and\n  Redux with drag and drop\n- Wrote the login page",
      ),
    ).toEqual([
      "Built the board in React and Redux with drag and drop",
      "Wrote the login page",
    ]);
  });

  it("ends a bullet at a blank line", () => {
    expect(texts("- Wrote the login page\n\nEducation")).toEqual([
      "Wrote the login page",
      "Education",
    ]);
  });

  it("does not cut at dots", () => {
    expect(texts("B.Sc. Computer Science, HIT")).toEqual([
      "B.Sc. Computer Science, HIT",
    ]);
  });

  it("handles Windows line endings", () => {
    expect(texts("Experience\r\n\r\nEducation")).toEqual([
      "Experience",
      "Education",
    ]);
  });

  it("returns an empty list for empty text", () => {
    expect(splitCv("")).toEqual([]);
  });
});
