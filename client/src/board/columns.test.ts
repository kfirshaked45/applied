import { describe, expect, it } from "vitest";
import type { Job } from "../api/types";
import { applyColumns, findColumn, moveInColumns, toColumns } from "./columns";

const job = (id: string, status: Job["status"], position: number): Job => ({
  id,
  status,
  position,
  title: id,
  company: "X",
  createdAt: "",
  updatedAt: "",
});

const jobs = [
  job("b", "saved", 1),
  job("a", "saved", 0),
  job("x", "applied", 0),
];

describe("board columns", () => {
  it("groups by status and sorts by position", () => {
    const cols = toColumns(jobs);
    expect(cols.saved).toEqual(["a", "b"]);
    expect(cols.applied).toEqual(["x"]);
    expect(cols.offer).toEqual([]);
  });

  it("finds a card's column, or treats a column id as itself", () => {
    const cols = toColumns(jobs);
    expect(findColumn(cols, "x")).toBe("applied");
    expect(findColumn(cols, "offer")).toBe("offer");
  });

  it("moves across columns and renumbers positions", () => {
    const cols = moveInColumns(toColumns(jobs), "a", "applied", 1);
    expect(cols.saved).toEqual(["b"]);
    expect(cols.applied).toEqual(["x", "a"]);
    const placed = applyColumns(jobs, cols);
    expect(placed.find((j) => j.id === "a")).toMatchObject({
      status: "applied",
      position: 1,
    });
    expect(placed.find((j) => j.id === "b")).toMatchObject({
      status: "saved",
      position: 0,
    });
  });
});
