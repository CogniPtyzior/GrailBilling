/**
 * Unit tests for the demo daily scheduler helpers.
 */
import { describe, expect, it } from "vitest";
import {
  computeNextDailyRun,
  createSingleFlightTask,
  parseDailyTime
} from "../../../src/shared/infrastructure/scheduler/daily-scheduler.js";

describe("daily scheduler", () => {
  // Ensures a reset scheduled later today does not drift to the next day.
  it("computes today's run when the scheduled time is still ahead", () => {
    const next = computeNextDailyRun(new Date("2026-06-16T20:00:00.000Z"), {
      hours: 23,
      minutes: 50
    });

    expect(next.getDate()).toBe(16);
    expect(next.getHours()).toBe(23);
    expect(next.getMinutes()).toBe(50);
  });

  // Ensures a reset scheduled earlier than now is postponed to tomorrow.
  it("computes tomorrow's run when the scheduled time already passed", () => {
    const next = computeNextDailyRun(new Date("2026-06-16T23:55:00.000Z"), {
      hours: 23,
      minutes: 50
    });

    expect(next.getDate()).toBe(17);
    expect(next.getHours()).toBe(23);
    expect(next.getMinutes()).toBe(50);
  });

  // Keeps invalid environment configuration from silently disabling the reset schedule.
  it("rejects invalid daily time values", () => {
    expect(() => parseDailyTime("25:99")).toThrow("Invalid daily time");
    expect(() => parseDailyTime("23h50")).toThrow("Invalid daily time");
  });

  // Prevents overlapping resets when a manual or scheduled reset is already running.
  it("skips concurrent executions of a single-flight task", async () => {
    let release!: () => void;
    let calls = 0;
    const task = createSingleFlightTask(async () => {
      calls += 1;
      await new Promise<void>((resolve) => {
        release = resolve;
      });
    });

    const first = task();
    const second = await task();
    release();

    expect(second).toBe(false);
    expect(await first).toBe(true);
    expect(calls).toBe(1);
  });
});
