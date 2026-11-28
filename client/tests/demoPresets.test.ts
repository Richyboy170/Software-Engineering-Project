import { describe, it, expect } from "vitest";
import { isDemoQuickFillEnabled } from "../src/demoPresets";

// QO-F01 (Lab 6 UAT finding, SlopSoftware): the "Demo Evaluator Quick Fill"
// buttons fill the local development password, so on the deployed Cloud Run
// build they always fail with HTTP 401. They must not appear in a production build.
describe("QO-F01: demo quick-fill visibility", () => {
  it("TEST-QOF01-01 hides quick-fill in a production build", () => {
    expect(isDemoQuickFillEnabled({ DEV: false })).toBe(false);
  });

  it("TEST-QOF01-02 keeps quick-fill in local development", () => {
    expect(isDemoQuickFillEnabled({ DEV: true })).toBe(true);
  });
});
