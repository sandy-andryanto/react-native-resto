const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Rules mirror the backend (validate.js): passwords 6–30 chars, customer name 6–50 chars. */
export const Validators = {
  required(value: string | undefined | null, field = 'This field'): string | undefined {
    return !value || value.trim().length === 0 ? `${field} is required.` : undefined;
  },

  email(value: string | undefined | null): string | undefined {
    if (!value || value.trim().length === 0) return 'E-mail address is required.';
    return EMAIL.test(value.trim()) ? undefined : 'Please enter a valid e-mail address.';
  },

  /** For signing in: only what the backend enforces, so older/shorter passwords still work. */
  loginPassword(value: string | undefined | null): string | undefined {
    if (!value) return 'Password is required.';
    if (value.length < 6) return 'Password must be at least 6 characters.';
    if (value.length > 30) return 'Password must be at most 30 characters.';
    return undefined;
  },

  /** For choosing a NEW password (reset / change). */
  newPassword(value: string | undefined | null): string | undefined {
    if (!value) return 'Password is required.';
    const errors: string[] = [];
    if (value.length < 8) errors.push('Your password must be at least 8 characters.');
    if (value.length > 30) errors.push('Your password must be at most 30 characters.');
    if (!/[a-z]/i.test(value)) errors.push('Your password must contain at least one letter.');
    if (!/[0-9]/.test(value)) errors.push('Your password must contain at least one digit.');
    return errors.length ? errors.join('\n') : undefined;
  },

  confirmPassword(value: string | undefined | null, original: string): string | undefined {
    if (!value) return 'Please confirm your password.';
    return value === original ? undefined : 'The password confirmation does not match.';
  },

  customerName(value: string | undefined | null): string | undefined {
    const v = value?.trim() ?? '';
    if (!v) return 'Customer name is required.';
    if (v.length < 6) return 'Customer name must be at least 6 characters.';
    if (v.length > 50) return 'Customer name must be at most 50 characters.';
    return undefined;
  },
};

/** Returns the first error among the entries, or undefined when all pass. */
export const firstError = (...errors: (string | undefined)[]) => errors.find(Boolean);
