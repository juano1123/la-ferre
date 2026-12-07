import Logo from "@/components/brand/Logo";
import Alert from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import { useSession } from "@/context/SessionContext";
import { buildSession, clearSession } from "@/store/auth";
import { useLoginMutation } from "@/store/services/AuthService";
import { getApiErrorMessage } from "@/utils/format";
import Head from "next/head";
import { useRouter } from "next/router";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail } from "react-feather";

const DEMO_EMAIL = "admin@laferre.uy";
const DEMO_PASSWORD = "Ferre123!";

const FEATURES = [
  "Stock actualizado al instante",
  "Entradas, salidas y ajustes trazables",
  "Alertas de reposición por artículo"
];

export default function LoginPage() {
  const router = useRouter();
  const { session, ready, signIn } = useSession();
  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const nextPath = useMemo(() => {
    const next = router.query.next;
    return typeof next === "string" && next.startsWith("/") ? next : "/";
  }, [router.query.next]);

  useEffect(() => {
    if (ready && session) void router.replace(nextPath);
  }, [ready, session, nextPath, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Ingresá tu email y contraseña.");
      return;
    }

    try {
      clearSession();
      const response = await login({ email: email.trim(), password }).unwrap();
      signIn(buildSession(response, email.trim()));
    } catch (loginError) {
      setError(
        getApiErrorMessage(
          loginError,
          "No pudimos iniciar sesión. Revisá tus datos."
        )
      );
    }
  };

  return (
    <>
      <Head>
        <title>Ingresar · La Ferre</title>
        <meta
          name="description"
          content="Acceso al sistema interno de inventario de La Ferre."
        />
      </Head>

      <div className="grid min-h-screen bg-paper lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-ink-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-60" />

          <div className="relative flex items-center gap-4">
            <Logo size={56} />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-ink-400">
                La Ferre
              </p>
              <p className="text-sm text-ink-300">
                Sistema interno de inventario
              </p>
            </div>
          </div>

          <div className="relative max-w-xl py-16">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.28em] text-ink-500">
              Control · Stock · Trazabilidad
            </p>
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-tight xl:text-5xl">
              El inventario de tu ferretería, en orden.
            </h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-300">
              Una única fuente de verdad para artículos, categorías y
              movimientos. Todo lo que entra y sale, registrado.
            </p>

            <ul className="mt-10 space-y-3">
              {FEATURES.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-3 text-sm text-ink-200"
                >
                  <span className="flex h-6 w-6 items-center justify-center border border-white/20 bg-white/5">
                    <Check size={13} />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-[10px] uppercase tracking-[0.18em] text-ink-500">
            <span>La Ferre · Montevideo</span>
            <span>v1.0</span>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 opacity-[0.05]"
          >
            <Logo size={420} />
          </div>
        </section>

        <section className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10">
          <div className="mx-auto w-full max-w-[380px]">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <Logo size={44} />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-500">
                  La Ferre
                </p>
                <p className="text-xs text-ink-500">Inventario</p>
              </div>
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-400">
              Acceso
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
              Iniciar sesión
            </h2>
            <p className="mt-2 text-sm text-ink-500">
              Ingresá con tu cuenta para administrar el inventario.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
              <Field label="Email" htmlFor="email" required>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
                    <Mail size={15} />
                  </span>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="tu@laferre.uy"
                    className="pl-9"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
              </Field>

              <Field label="Contraseña" htmlFor="password" required>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
                    <Lock size={15} />
                  </span>
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="pl-9 pr-10"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-ink-400 transition-colors hover:text-ink-900"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </Field>

              {error && <Alert>{error}</Alert>}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                loading={isLoading}
                icon={<ArrowRight size={16} />}
              >
                Entrar al panel
              </Button>
            </form>

            <div className="mt-7 border border-dashed border-ink-300 bg-white p-4">
              <p className="field-label">Acceso demo</p>
              <p className="mt-1.5 font-mono text-xs text-ink-600">
                {DEMO_EMAIL}
              </p>
              <p className="font-mono text-xs text-ink-600">{DEMO_PASSWORD}</p>
              <button
                type="button"
                onClick={() => {
                  setEmail(DEMO_EMAIL);
                  setPassword(DEMO_PASSWORD);
                  setError("");
                }}
                className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-900 underline decoration-ink-300 underline-offset-4 hover:decoration-ink-900"
              >
                Completar credenciales
              </button>
            </div>

            <p className="mt-6 text-xs text-ink-400">
              ¿Problemas para entrar? Contactá al administrador del sistema.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
