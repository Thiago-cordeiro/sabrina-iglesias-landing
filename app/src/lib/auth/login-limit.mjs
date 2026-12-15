const WINDOW_MS = 15 * 60 * 1000;
const MAX_GLOBAL_ATTEMPTS = 100;
const MAX_EMAIL_ATTEMPTS = 5;

export function createLoginLimiter() {
  let windowEndsAt = 0;
  let totalAttempts = 0;
  const attemptsByEmail = new Map();

  return (email, now = Date.now()) => {
    if (now >= windowEndsAt) {
      windowEndsAt = now + WINDOW_MS;
      totalAttempts = 0;
      attemptsByEmail.clear();
    }
    if (totalAttempts >= MAX_GLOBAL_ATTEMPTS) return false;
    totalAttempts += 1;

    const attempts = attemptsByEmail.get(email) ?? 0;
    if (attempts >= MAX_EMAIL_ATTEMPTS) return false;
    attemptsByEmail.set(email, attempts + 1);
    return true;
  };
}

export const allowLoginAttempt = createLoginLimiter();
