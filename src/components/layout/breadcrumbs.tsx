"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";
import { Fragment } from "react";

const segmentTranslations: Record<string, string> = {
  clients: "Clientes",
  new: "Nuevo",
  edit: "Editar",
  dashboard: "dashboard",
  settings: "Configuración",
  // Agrega más traducciones según sea necesario
};

const formatSegment = (segment: string) => {
  if (!segment) return "";
  const clean = segment.replace(/-/g, " ");
  // Si existe traducción, usarla; si no, capitalizar como antes
  return (
    segmentTranslations[clean.toLowerCase()] ||
    clean.replace(/\b\w/g, (char) => char.toUpperCase())
  );
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
    >
      <Link href="/dashboard" className="hover:text-foreground">
        <Home className="h-4 w-4" />
        <span className="sr-only">Home</span>
      </Link>

      {segments.map((segment, index) => {
        const href = `/${segments.slice(0, index + 1).join("/")}`;
        const isLast = index === segments.length - 1;

        return (
          <Fragment key={href}>
            <ChevronRight className="h-4 w-4" />
            <Link
              href={href}
              className={
                isLast ? "font-medium text-foreground" : "hover:text-foreground"
              }
              aria-current={isLast ? "page" : undefined}
            >
              {formatSegment(segment)}
            </Link>
          </Fragment>
        );
      })}
    </nav>
  );
}
