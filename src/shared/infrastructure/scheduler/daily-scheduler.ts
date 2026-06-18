/**
 * Small single-process scheduler for daily demo maintenance jobs.
 */
export type DailyTime = {
  hours: number;
  minutes: number;
};

export function parseDailyTime(value: string): DailyTime {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new Error(`Invalid daily time "${value}". Expected HH:mm.`);

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) throw new Error(`Invalid daily time "${value}". Expected HH:mm.`);

  return { hours, minutes };
}

export function computeNextDailyRun(now: Date, dailyTime: DailyTime): Date {
  const next = new Date(now);
  next.setHours(dailyTime.hours, dailyTime.minutes, 0, 0);

  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }

  return next;
}

export function createSingleFlightTask(task: () => Promise<void>): () => Promise<boolean> {
  let running = false;

  return async () => {
    if (running) return false;
    running = true;

    try {
      await task();
      return true;
    } finally {
      running = false;
    }
  };
}

export function scheduleDailyTask(input: {
  dailyTime: DailyTime;
  task: () => Promise<void>;
  onError?: (error: unknown) => void;
  now?: () => Date;
  setTimer?: typeof setTimeout;
}): void {
  const now = input.now ?? (() => new Date());
  const setTimer = input.setTimer ?? setTimeout;
  const task = createSingleFlightTask(input.task);

  const scheduleNext = () => {
    const delayMs = computeNextDailyRun(now(), input.dailyTime).getTime() - now().getTime();
    setTimer(async () => {
      try {
        await task();
      } catch (error) {
        input.onError?.(error);
      } finally {
        scheduleNext();
      }
    }, delayMs);
  };

  scheduleNext();
}
