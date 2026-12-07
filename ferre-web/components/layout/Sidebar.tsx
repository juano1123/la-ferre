import { classNames } from "@/utils/classNames";
import { Box, Grid, Layers, Repeat, Users, X } from "react-feather";
import Link from "next/link";
import { useRouter } from "next/router";
import { ComponentType } from "react";
import Logo from "@/components/brand/Logo";
import { useSession } from "@/context/SessionContext";
import { getInitials } from "@/utils/format";

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ size?: number | string; className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Resumen", icon: Grid },
  { href: "/articulos", label: "Artículos", icon: Box },
  { href: "/categorias", label: "Categorías", icon: Layers },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/movimientos", label: "Movimientos", icon: Repeat }
];

interface SidebarProps {
  onNavigate?: () => void;
  onClose?: () => void;
}

export default function Sidebar({ onNavigate, onClose }: SidebarProps) {
  const router = useRouter();
  const { session } = useSession();

  const isActive = (href: string) =>
    href === "/" ? router.pathname === "/" : router.pathname.startsWith(href);

  return (
    <div className="flex h-full w-full flex-col bg-ink-950 text-white">
      <div className="flex items-center justify-between px-5 pb-6 pt-5">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-3">
          <Logo size={44} />
          <span className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-400">
              La Ferre
            </span>
            <span className="text-[11px] text-ink-300">Inventario</span>
          </span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="flex h-8 w-8 items-center justify-center text-ink-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav aria-label="Navegación principal" className="flex-1 py-2">
        <p className="px-5 pb-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-500">
          Operaciones
        </p>
        <ul>
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={classNames(
                    "flex items-center gap-3 border-l-2 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
                    active
                      ? "border-white bg-white/10 text-white"
                      : "border-transparent text-ink-400 hover:border-ink-600 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center border border-white/20 bg-white/10 text-[11px] font-semibold tracking-wider text-white">
            {getInitials(session?.firstName, session?.lastName, session?.email)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {session?.firstName
                ? `${session.firstName} ${session.lastName ?? ""}`
                : session?.email}
            </p>
            <p className="truncate text-[10px] uppercase tracking-[0.14em] text-ink-500">
              {session?.roleName ?? "Usuario"}
            </p>
          </div>
        </div>
        <p className="mt-4 text-[9px] uppercase tracking-[0.16em] text-ink-600">
          La Ferre · Sistema interno
        </p>
      </div>
    </div>
  );
}
