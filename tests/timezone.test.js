const { calculateStreaks } = require('../backend/utils/timezone');
const { getCheckInPersistenceError } = require('../backend/utils/checkinValidation');

const zone = 'Asia/Kolkata';
afterEach(() => vi.useRealTimers());

describe('timezone-aware streaks', () => {
  it('counts check-ins 20 hours apart across a Kolkata midnight as two days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-27T06:30:00.000Z'));
    // 23:30 Aug 26 IST and 19:30 Aug 27 IST are only 20h apart, but are two local days.
    expect(calculateStreaks(['2026-08-26', '2026-08-27'], zone)).toEqual({ currentStreak: 2, longestStreak: 2 });
  });

  it('resets an inactive current streak when check-ins are separated by more than one local day', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-27T06:30:00.000Z'));
    expect(calculateStreaks(['2026-08-24', '2026-08-27'], zone)).toEqual({ currentStreak: 1, longestStreak: 1 });
  });

  it('backfilling a missing local day bridges runs and recalculates longest streak', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-28T06:30:00.000Z'));
    expect(calculateStreaks(['2026-08-25', '2026-08-27', '2026-08-28'], zone)).toEqual({ currentStreak: 2, longestStreak: 2 });
    expect(calculateStreaks(['2026-08-25', '2026-08-26', '2026-08-27', '2026-08-28'], zone)).toEqual({ currentStreak: 4, longestStreak: 4 });
  });

  it('rejects a duplicate same-day check-in from the database unique constraint', () => {
    expect(getCheckInPersistenceError({ code: 'P2002' })).toBe('A check-in is already logged for this local day.');
    expect(getCheckInPersistenceError(new Error('network failure'))).toBeNull();
  });
});
