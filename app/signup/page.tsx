'use client';

import { useEffect, useMemo, useState } from 'react';
import styles from './SignupPage.module.css';

type FormState = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

type FormErrors = Partial<Record<keyof FormState, string>> & { global?: string };

type PasswordCriteria = {
  minLength: boolean;
  maxLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  noDictionaryWord: boolean;
  noSequential: boolean;
  noRepeat: boolean;
};

const APP_NAME = 'YourJobPortal';
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

const DICTIONARY_BLOCKLIST = [
  'password',
  'qwerty',
  'letmein',
  'welcome',
  'admin',
  'login',
  'user',
  'abc123',
  'iloveyou',
  'sunshine',
  'monkey',
  'dragon',
];

function containsDictionaryWord(password: string): boolean {
  const lower = password.toLowerCase();
  return DICTIONARY_BLOCKLIST.some((w) => lower.includes(w));
}

function containsSequential(password: string, threshold: number = 5): boolean {
  if (!password) return false;
  const s = password;
  // Check ascending numeric and alphabetic sequences of length >= threshold
  let run = 1;
  for (let i = 1; i < s.length; i++) {
    const prev = s.charCodeAt(i - 1);
    const curr = s.charCodeAt(i);
    if (curr === prev + 1) {
      run += 1;
      if (run >= threshold) return true;
    } else {
      run = 1;
    }
  }
  return false;
}

function containsRepetition(password: string, threshold: number = 4): boolean {
  if (!password) return false;
  // Four or more same characters in a row
  return /(.)\1{3,}/.test(password);
}

function evaluatePasswordCriteria(password: string): PasswordCriteria {
  const minLength = password.length >= 8;
  const maxLength = password.length <= 128; // allow long passphrases
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const noDictionaryWord = !containsDictionaryWord(password);
  const noSequential = !containsSequential(password, 5);
  const noRepeat = !containsRepetition(password, 4);
  return {
    minLength,
    maxLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecial,
    noDictionaryWord,
    noSequential,
    noRepeat,
  };
}

export default function SignupPage() {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const criteria = useMemo(() => evaluatePasswordCriteria(form.password), [form.password]);
  const isPasswordStrong = Object.values(criteria).every(Boolean);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: undefined, global: undefined }));
  }

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required';

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required';
    } else if (!isPasswordStrong) {
      nextErrors.password = 'Please meet all password requirements.';
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password';
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    if (!form.acceptTerms) {
      nextErrors.acceptTerms = 'You must accept the Terms';
    }

    return nextErrors;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      // TODO: Replace with your signup API call
      await new Promise((r) => setTimeout(r, 900));
      alert(`Welcome to ${APP_NAME}, ${form.fullName}!`);
    } catch (err) {
      setErrors({ global: 'Something went wrong. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    if (typeof window === 'undefined') return;
    const id = 'google-gis';
    if (document.getElementById(id)) return;
    const script = document.createElement('script');
    script.id = id;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
    return () => {
      // keep script for reuse between navigations
    };
  }, []);

  function handleGoogleSignIn() {
    // Prefer NextAuth if configured, otherwise use Google Identity Services OAuth code flow
    const nextAuthUrl = '/api/auth/signin/google?callbackUrl=/';
    // Heuristic: try navigating to NextAuth route, user can go back if not configured
    window.location.href = nextAuthUrl;
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.heroPane} aria-hidden>
          <div className={styles.heroArt} />
          <div className={styles.brandLockup}>
            <div className={styles.brandMark} aria-hidden />
            <h1 className={styles.brandName}>{APP_NAME}</h1>
            <p className={styles.brandTagline}>Find your next role faster. Join and get matched with top jobs.</p>
          </div>
        </section>

        <section className={styles.formPane}>
          <div className={styles.card}>
            <header className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Create your account</h2>
              <p className={styles.cardSubtitle}>Sign up to continue with {APP_NAME}</p>
              {errors.global && (
                <div className={styles.globalError} role="alert">
                  {errors.global}
                </div>
              )}
            </header>

            <div className={styles.oAuthRow}>
              <button type="button" className={styles.googleButton} onClick={handleGoogleSignIn}>
                <span className={styles.googleGlyph} aria-hidden>G</span>
                Continue with Google
              </button>
              <div className={styles.divider}><span>or</span></div>
            </div>

            <form className={styles.form} onSubmit={onSubmit} noValidate>
              <div className={styles.field}>
                <label htmlFor="fullName" className={styles.label}>Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={onChange}
                  className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                  aria-invalid={!!errors.fullName}
                  aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  placeholder="John Doe"
                />
                {errors.fullName && (
                  <span id="fullName-error" className={styles.errorText}>{errors.fullName}</span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={onChange}
                  className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <span id="email-error" className={styles.errorText}>{errors.email}</span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="password" className={styles.label}>Password</label>
                <div className={styles.passwordWrapper}>
                  <input
                    id="password"
                    name="password"
                    type={isPasswordVisible ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={onChange}
                    className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    placeholder="At least 8 characters"
                  />
                  <button
                    type="button"
                    className={styles.togglePw}
                    onClick={() => setIsPasswordVisible((v) => !v)}
                    aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                  >
                    {isPasswordVisible ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && (
                  <span id="password-error" className={styles.errorText}>{errors.password}</span>
                )}

                <ul className={styles.checklist} aria-live="polite">
                  <li className={criteria.minLength ? styles.itemOk : styles.itemFail}>At least 8 characters</li>
                  <li className={criteria.maxLength ? styles.itemOk : styles.itemFail}>No more than 128 characters</li>
                  <li className={criteria.hasUppercase ? styles.itemOk : styles.itemFail}>Contains an uppercase letter</li>
                  <li className={criteria.hasLowercase ? styles.itemOk : styles.itemFail}>Contains a lowercase letter</li>
                  <li className={criteria.hasNumber ? styles.itemOk : styles.itemFail}>Contains a number</li>
                  <li className={criteria.hasSpecial ? styles.itemOk : styles.itemFail}>Contains a special character (!@#$% etc.)</li>
                  <li className={criteria.noDictionaryWord ? styles.itemOk : styles.itemFail}>Does not contain common words (e.g., "password")</li>
                  <li className={criteria.noSequential ? styles.itemOk : styles.itemFail}>No sequential characters (e.g., 123456)</li>
                  <li className={criteria.noRepeat ? styles.itemOk : styles.itemFail}>No repeated characters (e.g., aaaa)</li>
                </ul>
              </div>

              <div className={styles.field}>
                <label htmlFor="confirmPassword" className={styles.label}>Confirm password</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={isPasswordVisible ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={onChange}
                  className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                  placeholder="Re-enter your password"
                />
                {errors.confirmPassword && (
                  <span id="confirmPassword-error" className={styles.errorText}>{errors.confirmPassword}</span>
                )}
              </div>

              <div className={styles.checkboxRow}>
                <input
                  id="acceptTerms"
                  name="acceptTerms"
                  type="checkbox"
                  checked={form.acceptTerms}
                  onChange={onChange}
                  className={styles.checkbox}
                  aria-invalid={!!errors.acceptTerms}
                  aria-describedby={errors.acceptTerms ? 'terms-error' : undefined}
                />
                <label htmlFor="acceptTerms" className={styles.checkboxLabel}>I agree to the Terms and Privacy Policy</label>
              </div>
              {errors.acceptTerms && (
                <span id="terms-error" className={styles.errorText}>{errors.acceptTerms}</span>
              )}

              <button type="submit" className={styles.submit} disabled={isSubmitting || !isPasswordStrong}>
                {isSubmitting ? 'Creating account…' : 'Create account'}
              </button>

              <p className={styles.loginHint}>
                Already have an account? <a href="/login">Log in</a>
              </p>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}