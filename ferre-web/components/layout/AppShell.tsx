import { useSession } from "@/context/SessionContext";
import { useLogoutMutation } from "@/store/services/AuthService";
import { classNames } from "@/utils/classNames";
import { getInitials } from "@/utils/format";
import { LogOut, Menu } from "react-feather";
import { useRouter } from "next/router";
import { ReactNode, useEffect, useState } from "react";
import Logo from "@/components/brand/Logo";
import Spinner from "@/components/ui/Spinner";
import CurrencySwitch from "./CurrencySwitch";
import Sidebar from "./Sidebar";

const SECTION_TITLES: { match: string; title: string }[] = [
  { match: "/articulos", title: "Artículos" },
  { match: "/categorias", title: "Categorías" },
  { match: "/clientes", title: "Clientes" },
  { match: "/movimientos", title: "Movimientos" },
  { match: "/", title: "Resumen" }
];

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-ink-950">
      <Logo size={64} />
      <Spinner size="md" className="text-ink-500" />
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-500">
        La Ferre · Inventario
      </p>
    </div>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const { session, ready, signOut } = useSession();
  const [logout] = useLogoutMutation();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      void router.replace(`/login?next=${encodeURIComponent(router.asPath)}`);
    }
  }, [ready, session, router]);

  useEffect(() => {
    const handleRouteChange = () => setMobileOpen(false);
    router.events.on("routeChangeStart", handleRouteChange);
    return () => router.events.off("routeChangeStart", handleRouteChange);
  }, [router.events]);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } catch {
      // The session is cleared locally even if the API call fails.
    }
    signOut();
    void router.replace("/login");
  };

  if (!ready || !session) return <FullScreenLoader />;

  const sectionTitle =
    SECTION_TITLES.find(
      ({ match }) => match !== "/" && router.pathname.startsWith(match)
    )?.title ?? "Resumen";

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-ink-900 lg:block">
        <Sidebar />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 animate-fade-in bg-ink-950/60 backdrop-blur-[2px]"
          />
          <div className="relative h-full w-72 animate-slide-in border-r border-ink-900">
            <Sidebar
              onNavigate={() => setMobileOpen(false)}
              onClose={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-ink-200 bg-paper/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Abrir menú"
                className="flex h-9 w-9 items-center justify-center border border-ink-300 bg-white text-ink-700 lg:hidden"
              >
                <Menu size={18} />
              </button>
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">
                <span className="hidden sm:inline">Inventario</span>
                <span className="hidden text-ink-300 sm:inline">/</span>
                <span className="text-ink-900">{sectionTitle}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CurrencySwitch />
              <span className="hidden h-8 w-px bg-ink-200 sm:block" />
              <div className="hidden items-center gap-2 sm:flex">
                <span className="flex h-8 w-8 items-center justify-center border border-ink-300 bg-white text-[10px] font-semibold tracking-wider text-ink-700">
                  {getInitials(
                    session.firstName,
                    session.lastName,
                    session.email
                  )}
                </span>
                <span className="max-w-[160px] truncate text-xs font-medium text-ink-600">
                  {session.email}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className={classNames(
                  "flex h-9 w-9 items-center justify-center border border-ink-300 bg-white text-ink-600",
                  "transition-colors hover:border-ink-900 hover:text-ink-900"
                )}
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
