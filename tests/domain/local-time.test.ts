import { formatLocalTime } from "../../src/domain/wait-times";

describe("formatLocalTime (US-12)", () => {
  it("shows the device's local hour and minute with two digits", () => {
    expect(formatLocalTime(new Date(2027, 0, 2, 9, 5))).toBe("09:05");
    expect(formatLocalTime(new Date(2027, 0, 2, 21, 47))).toBe("21:47");
  });
});
