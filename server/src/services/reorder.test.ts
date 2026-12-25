import { describe, expect, it } from "vitest";
import { reorder, type Placed } from "./reorder.js";

const board: Placed[] = [
  { id: "a", status: "saved", position: 0 },
  { id: "b", status: "saved", position: 1 },
  { id: "c", status: "saved", position: 2 },
  { id: "x", status: "applied", position: 0 },
];

describe("reorder", () => {
  it("moves a card down inside the same column", () => {
    expect(reorder(board, "a", "saved", 2)).toEqual([
      { id: "a", status: "saved", position: 2 },
      { id: "b", status: "saved", position: 0 },
      { id: "c", status: "saved", position: 1 },
    ]);
  });

  it("moves a card to another column and closes the gap behind it", () => {
    expect(reorder(board, "b", "applied", 0)).toEqual([
      { id: "b", status: "applied", position: 0 },
      { id: "c", status: "saved", position: 1 },
      { id: "x", status: "applied", position: 1 },
    ]);
  });

  it("clamps a position past the end to the bottom", () => {
    expect(reorder(board, "a", "applied", 99)).toContainEqual({
      id: "a",
      status: "applied",
      position: 1,
    });
  });

  it("returns nothing when the card does not move", () => {
    expect(reorder(board, "b", "saved", 1)).toEqual([]);
  });
});
