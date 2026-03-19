"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { useAuth } from "@/components/auth-provider";
import { auth, googleProvider } from "@/lib/firebase";

const socialOptions = [{ name: "Google", className: "google", provider: googleProvider }];
const termsUrl = "/terms";
const privacyUrl = "/privacy";

export default function Home() {
  const router = useRouter();
  const { user, loading, hasConfig } = useAuth();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/practice");
    }
  }, [loading, router, user]);

  async function handleSocialSignIn(providerName: string) {
    const provider = socialOptions.find((option) => option.name === providerName)?.provider;

    if (!auth || !provider) {
      setError("Firebase Auth is not configured yet. Add your Firebase env values first.");
      return;
    }

    setBusy(providerName);
    setError(null);

    try {
      await signInWithPopup(auth, provider);
      router.replace("/practice");
    } catch (nextError) {
      setError(getAuthErrorMessage(nextError));
    } finally {
      setBusy(null);
    }
  }

  async function handleEmailAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!auth) {
      setError("Firebase Auth is not configured yet. Add your Firebase env values first.");
      return;
    }

    setBusy(mode);
    setError(null);

    try {
      if (mode === "signup") {
        const credential = await createUserWithEmailAndPassword(auth, email, password);

        if (fullName.trim()) {
          await updateProfile(credential.user, { displayName: fullName.trim() });
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      router.replace("/practice");
    } catch (nextError) {
      setError(getAuthErrorMessage(nextError));
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return (
      <main className="status-screen">
        <p>Checking your account...</p>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <div className="visual-card">
          <Image
            src="/study-illustration-cutout.png"
            alt="Student studying on a laptop"
            fill
            className="study-illustration-image"
            priority
            sizes="(max-width: 640px) 80vw, 440px"
          />
        </div>

        <div className="fact-block">
          <p className="fact-title">Did you know?</p>
          <p className="fact-copy">
            College Board tests the same patterns over and over again. Once you
            learn to recognize them, SAT becomes much more predictable.
          </p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <p className="eyebrow">SATEZ</p>
          <h1>Log in and start SAT prep.</h1>
          <p className="auth-subcopy">
            Use Google or an email account to unlock your SAT math practice.
          </p>

          {!hasConfig ? (
            <div className="config-warning">
              Firebase is not configured yet. Add the values from
              <code>.env.example</code> into <code>.env.local</code> to enable auth.
            </div>
          ) : null}

          <div className="social-stack">
            {socialOptions.map((option) => (
              <button
                key={option.name}
                className="social-button"
                type="button"
                onClick={() => handleSocialSignIn(option.name)}
                aria-label={`Continue with ${option.name}`}
                disabled={busy !== null || !hasConfig}
              >
                <span className={`social-mark ${option.className}`}>
                  {option.name === "Google" ? <GoogleMark /> : "f"}
                </span>
                <span>
                  {busy === option.name ? "Connecting..." : `Continue with ${option.name}`}
                </span>
              </button>
            ))}
          </div>

          <div className="divider">
            <span>{mode === "signup" ? "Or sign up with email" : "Or log in with email"}</span>
          </div>

          <form className="auth-form" onSubmit={handleEmailAuth}>
            {mode === "signup" ? (
              <label className="field">
                <span>Full name</span>
                <input
                  type="text"
                  placeholder="Student name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                />
              </label>
            ) : null}

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </label>

            {error ? <p className="auth-error">{error}</p> : null}

            <button className="primary-button" type="submit" disabled={busy !== null || !hasConfig}>
              {busy === mode
                ? mode === "signup"
                  ? "Creating account..."
                  : "Logging in..."
                : mode === "signup"
                  ? "Sign up with email"
                  : "Log in with email"}
            </button>
          </form>

          <p className="auth-note">
            By continuing, you agree to the{" "}
            <Link href={termsUrl}>SATEZ Terms of Service</Link> and{" "}
            <Link href={privacyUrl}>Privacy Policy</Link>.
          </p>

          <p className="auth-footer">
            {mode === "signup" ? "Already have an account?" : "Need an account?"}{" "}
            <button
              type="button"
              className="auth-switch"
              onClick={() => {
                setMode(mode === "signup" ? "login" : "signup");
                setError(null);
              }}
            >
              {mode === "signup" ? "Log in instead" : "Create one now"}
            </button>
          </p>

          <p className="auth-footer auth-footer-secondary">
            Want to inspect the student experience? <Link href="/practice">Preview practice</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

function getAuthErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    switch (error.code) {
      case "auth/account-exists-with-different-credential":
        return "An account already exists with a different sign-in method for this email.";
      case "auth/email-already-in-use":
        return "That email is already in use. Try logging in instead.";
      case "auth/invalid-credential":
      case "auth/invalid-email":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return "Your email or password is incorrect.";
      case "auth/popup-closed-by-user":
        return "The sign-in popup was closed before authentication completed.";
      case "auth/weak-password":
        return "Use a stronger password with at least 8 characters.";
      default:
        return "Authentication failed. Check your Firebase setup and try again.";
    }
  }

  return "Authentication failed. Check your Firebase setup and try again.";
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="google-logo">
      <path
        fill="#EA4335"
        d="M12.24 10.285V14.4h5.879c-.259 1.327-1.812 3.892-5.879 3.892-3.538 0-6.421-2.93-6.421-6.542s2.883-6.542 6.421-6.542c2.014 0 3.361.86 4.133 1.603l2.821-2.723C17.381 2.41 14.999 1.4 12.24 1.4 6.976 1.4 2.7 5.675 2.7 10.95s4.276 9.55 9.54 9.55c5.505 0 9.155-3.87 9.155-9.322 0-.627-.067-1.104-.151-1.593H12.24Z"
      />
      <path
        fill="#34A853"
        d="M2.7 6.879 6.086 9.36c.916-2.723 3.489-4.652 6.154-4.652 2.014 0 3.361.86 4.133 1.603l2.821-2.723C17.381 2.41 14.999 1.4 12.24 1.4 8.065 1.4 4.443 3.783 2.7 6.879Z"
      />
      <path
        fill="#FBBC05"
        d="M12.24 20.5c2.692 0 4.96-.889 6.613-2.415l-3.058-2.508c-.82.574-1.904.977-3.555.977-4.05 0-5.592-2.565-5.878-3.835L2.75 15.16C4.477 18.296 8.058 20.5 12.24 20.5Z"
      />
      <path
        fill="#4285F4"
        d="M21.395 11.178c0-.627-.067-1.104-.151-1.593H12.24V13.7h5.879c-.259 1.327-1.812 3.892-5.879 3.892-3.538 0-6.421-2.93-6.421-6.542 0-1.124.283-2.181.783-3.107L2.7 6.879C1.63 8.77 1.02 10.813 1.02 12.95c0 5.275 4.276 9.55 9.54 9.55 5.505 0 9.155-3.87 9.155-9.322Z"
      />
    </svg>
  );
}
