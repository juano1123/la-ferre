import Logo from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import Head from "next/head";
import { ArrowLeft, Box } from "react-feather";

export default function NotFound() {
  return (
    <>
      <Head>
        <title>Página no encontrada · La Ferre</title>
      </Head>

      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink-950 px-6 py-16 text-white">
        <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-50" />

        <div className="relative flex w-full max-w-lg flex-col items-center text-center">
          <Logo size={72} />

          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.28em] text-ink-500">
            Error 404
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight">
            Esta página no existe.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-300">
            Puede que el enlace esté roto o que la página se haya movido. Volvé
            al resumen para seguir trabajando.
          </p>

          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
            <ButtonLink
              href="/"
              variant="inverse"
              icon={<ArrowLeft size={15} />}
            >
              Volver al resumen
            </ButtonLink>
            <ButtonLink
              href="/articulos"
              variant="secondary"
              className="border-white/25 bg-transparent text-white hover:border-white hover:bg-white hover:text-ink-900"
              icon={<Box size={15} />}
            >
              Ver artículos
            </ButtonLink>
          </div>

          <p className="mt-12 text-[9px] uppercase tracking-[0.2em] text-ink-600">
            La Ferre · Sistema interno de inventario
          </p>
        </div>
      </div>
    </>
  );
}
