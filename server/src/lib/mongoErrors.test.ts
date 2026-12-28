import { describe, expect, it } from "vitest";
import { explainMongoError } from "./mongoErrors.js";

describe("explainMongoError", () => {
  it("spots a wrong Atlas password", () => {
    expect(
      explainMongoError(new Error("bad auth : authentication failed")),
    ).toMatch(/username or password/);
  });
  it("spots a wrong cluster host", () => {
    expect(
      explainMongoError(
        new Error("querySrv ENOTFOUND _mongodb._tcp.x.mongodb.net"),
      ),
    ).toMatch(/doesn't exist/);
  });
  it("spots a blocked IP", () => {
    expect(
      explainMongoError(new Error("Server selection timed out after 10000 ms")),
    ).toMatch(/Network Access/);
  });
});
