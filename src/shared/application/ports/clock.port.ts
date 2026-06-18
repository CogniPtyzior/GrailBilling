/**
 * Clock abstraction used to make time-dependent use cases testable.
 */
export interface ClockPort {
  now(): Date;
}

export class SystemClock implements ClockPort {
  now(): Date {
    return new Date();
  }
}
