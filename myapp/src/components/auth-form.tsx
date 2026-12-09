"use client";

import Link from "next/link";
import { getSession, signIn, signOut, useSession } from "next-auth/react";
import { Suspense, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { registerUser } from "@/actions/auth.actions";
import { loginSchema, registerSchema } from "@/lib/validations";

const REMEMBER_EMAIL_KEY = "nova_remember_email";
const emptySubscribe = () => () => {};

function getRememberedEmail() {
  try {
    return window.localStorage.getItem(REMEMBER_EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
}

function getSafeCallbackUrl(raw: string | null) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12s3.4-5.5 9.5-5.5S21.5 12 21.5 12 18.1 17.5 12 17.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.7" />
      {visible && <path d="m4 4 16 16" />}
    </svg>
  );
}

function PasswordField({
  value,
  onChange,
  autoComplete,
  minLength,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="auth-field">
      Password
      <span className="password-input">
        <input
          name="password"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          aria-describedby={error ? "password-error" : undefined}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          <EyeIcon visible={visible} />
        </button>
      </span>
      {error && (
        <small id="password-error" role="alert">
          {error}
        </small>
      )}
    </label>
  );
}

function SignedInNotice({
  name,
  email,
  isAdmin = false,
}: {
  name?: string | null;
  email?: string | null;
  isAdmin?: boolean;
}) {
  return (
    <div style={{ display: "grid", gap: "14px" }}>
      <div className="form-message success" role="status">
        <strong>Signed in</strong>
        <span>
          You are currently signed in as {name || email || "a NOVA member"}.
        </span>
      </div>
      {isAdmin && (
        <Link className="button" href="/admin">
          Open inventory panel →
        </Link>
      )}
      <Link className={isAdmin ? "button button-light" : "button"} href="/">
        Continue to store →
      </Link>
      <button
        type="button"
        className="button button-light"
        onClick={() => void signOut({ callbackUrl: isAdmin ? "/admin/login" : "/login" })}
      >
        Sign out
      </button>
    </div>
  );
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  const justRegistered = searchParams.get("registered") === "1";

  const rememberedEmail = useSyncExternalStore(emptySubscribe, getRememberedEmail, () => "");
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [rememberInput, setRememberInput] = useState<boolean | null>(null);
  const email = emailInput ?? rememberedEmail;
  const rememberMe = rememberInput ?? Boolean(rememberedEmail);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setPending(true);
    try {
      try {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBER_EMAIL_KEY, parsed.data.email);
        } else {
          window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // Ignore storage access errors
      }

      const result = await signIn("credentials", {
        redirect: false,
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (!result || result.error) {
        if (result?.error === "DatabaseNotConfigured") {
          setError("Database is not configured. Please check MONGODB_URI.");
        } else {
          setError("Incorrect email or password. Please try again.");
        }
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("We could not sign you in right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back."
      subtitle="Sign in to see your saved pieces and keep track of your orders."
    >
      {status === "authenticated" && session?.user ? (
        <SignedInNotice
          name={session.user.name}
          email={session.user.email}
          isAdmin={session.user.role === "ADMIN"}
        />
      ) : (
        <>
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {justRegistered && !error && (
              <div className="form-message success" role="status">
                <strong>Account created</strong>
                <span>Please sign in with your email and password.</span>
              </div>
            )}

            <label className="auth-field">
              Email address
              <input
                required
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmailInput(event.target.value)}
                autoComplete="email"
                aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              />
              {fieldErrors.email && (
                <small id="login-email-error" role="alert">
                  {fieldErrors.email}
                </small>
              )}
            </label>

            <PasswordField
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              error={fieldErrors.password}
            />

            <div className="auth-options">
              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberInput(event.target.checked)}
                />{" "}
                Remember me
              </label>
              <a href="mailto:hello@novahome.com?subject=Password%20reset">Forgot password?</a>
            </div>

            {error && (
              <div className="form-message error" role="alert">
                <strong>Unable to sign in</strong>
                <span>{error}</span>
              </div>
            )}

            <button className="button" disabled={pending} type="submit">
              {pending ? "Signing in…" : "Sign in →"}
            </button>
          </form>

          <p className="auth-switch">
            New to NOVA? <Link href="/register">Create an account</Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        name: flat.name?.[0],
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      setMessage({ type: "error", text: "Please review the highlighted fields." });
      return;
    }

    setPending(true);
    try {
      const formData = new FormData();
      formData.set("name", parsed.data.name);
      formData.set("email", parsed.data.email);
      formData.set("password", parsed.data.password);

      const result = await registerUser(null, formData);
      if (!result.success) {
        setFieldErrors({
          name: result.fieldErrors?.name?.[0],
          email: result.fieldErrors?.email?.[0],
          password: result.fieldErrors?.password?.[0],
        });
        setMessage({ type: "error", text: result.message });
        return;
      }

      setMessage({ type: "success", text: result.message });

      const signInResult = await signIn("credentials", {
        redirect: false,
        email: result.values?.email ?? parsed.data.email,
        password: parsed.data.password,
      });

      if (signInResult?.ok && !signInResult.error) {
        router.push(callbackUrl);
        router.refresh();
      } else {
        router.push("/login?registered=1");
      }
    } catch {
      setMessage({
        type: "error",
        text: "We could not create your account right now. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Make it yours."
      subtitle="Create your account to save favourite pieces and enjoy a simpler checkout."
    >
      {status === "authenticated" && session?.user ? (
        <SignedInNotice
          name={session.user.name}
          email={session.user.email}
          isAdmin={session.user.role === "ADMIN"}
        />
      ) : (
        <>
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <label className="auth-field">
              Full name
              <input
                required
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
              />
              {fieldErrors.name && (
                <small id="name-error" role="alert">
                  {fieldErrors.name}
                </small>
              )}
            </label>

            <label className="auth-field">
              Email address
              <input
                required
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
              />
              {fieldErrors.email && (
                <small id="email-error" role="alert">
                  {fieldErrors.email}
                </small>
              )}
            </label>

            <PasswordField
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              minLength={8}
              error={fieldErrors.password}
            />

            {message && (
              <div
                className={`form-message ${message.type}`}
                role={message.type === "success" ? "status" : "alert"}
              >
                <strong>{message.type === "success" ? "You’re all set." : "A quick note"}</strong>
                <span>{message.text}</span>
              </div>
            )}

            <button className="button" disabled={pending} type="submit">
              {pending ? "Creating account…" : "Create account →"}
            </button>
          </form>

          <p className="auth-switch">
            Already a member? <Link href="/login">Sign in</Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}

export function LoginForm() {
  return (
    <Suspense
      fallback={
        <AuthShell
          title="Welcome back."
          subtitle="Sign in to see your saved pieces and keep track of your orders."
        >
          <p className="auth-subtitle">Loading sign in…</p>
        </AuthShell>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}

export function RegisterForm() {
  return (
    <Suspense
      fallback={
        <AuthShell
          title="Make it yours."
          subtitle="Create your account to save favourite pieces and enjoy a simpler checkout."
        >
          <p className="auth-subtitle">Loading registration…</p>
        </AuthShell>
      }
    >
      <RegisterFormInner />
    </Suspense>
  );
}

function AdminLoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl") || "/admin");
  const accessDenied = searchParams.get("error") === "AdminRequired";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState(
    accessDenied ? "This account does not have administrator permissions. Sign in with an admin account." : ""
  );
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setPending(true);
    try {
      const result = await signIn("credentials", {
        redirect: false,
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (!result || result.error) {
        if (result?.error === "DatabaseNotConfigured") {
          setError("Database is not configured. Please check MONGODB_URI.");
        } else {
          setError("Incorrect admin email or password. Please try again.");
        }
        return;
      }

      const updatedSession = await getSession();
      if (updatedSession?.user?.role !== "ADMIN") {
        await signOut({ redirect: false });
        setError("This account does not have administrator permissions.");
        return;
      }

      router.push(callbackUrl.startsWith("/admin") ? callbackUrl : "/admin");
      router.refresh();
    } catch {
      setError("We could not sign you in right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Admin portal."
      subtitle="Sign in with your administrator credentials to manage NOVA inventory and stock."
    >
      {status === "authenticated" && session?.user?.role === "ADMIN" ? (
        <SignedInNotice name={session.user.name} email={session.user.email} isAdmin />
      ) : (
        <>
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <label className="auth-field">
              Admin email
              <input
                required
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                aria-describedby={fieldErrors.email ? "admin-email-error" : undefined}
              />
              {fieldErrors.email && (
                <small id="admin-email-error" role="alert">
                  {fieldErrors.email}
                </small>
              )}
            </label>

            <PasswordField
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              error={fieldErrors.password}
            />

            {error && (
              <div className="form-message error" role="alert">
                <strong>Admin sign-in failed</strong>
                <span>{error}</span>
              </div>
            )}

            <button className="button" disabled={pending} type="submit">
              {pending ? "Verifying admin…" : "Sign in to inventory →"}
            </button>

            {process.env.NODE_ENV !== "production" && (
              <button
                type="button"
                className="button button-light"
                onClick={() => {
                  setEmail("admin@novahome.com");
                  setPassword("Admin@123456");
                  setError("");
                  setFieldErrors({});
                }}
              >
                Use demo admin credentials
              </button>
            )}
          </form>

          <p className="auth-switch">
            Customer account? <Link href="/login">Go to customer sign in</Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}

export function AdminLoginForm() {
  return (
    <Suspense
      fallback={
        <AuthShell
          title="Admin portal."
          subtitle="Sign in with your administrator credentials to manage NOVA inventory and stock."
        >
          <p className="auth-subtitle">Loading admin sign in…</p>
        </AuthShell>
      }
    >
      <AdminLoginFormInner />
    </Suspense>
  );
}

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link className="brand" href="/">
          NOVA
        </Link>
        <div>
          <p className="eyebrow">A home to return to</p>
          <h1>Beautifully useful, every day.</h1>
          <p>Thoughtful pieces selected for rooms that feel genuinely yours.</p>
        </div>
        <span className="auth-aside-note">
          Considered essentials
          <br />
          for everyday rituals.
        </span>
      </section>
      <section className="auth-panel">
        <Link className="auth-back" href="/">
          ← Back to the store
        </Link>
        <div className="auth-card">
          <p className="eyebrow">NOVA account</p>
          <h2>{title}</h2>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
