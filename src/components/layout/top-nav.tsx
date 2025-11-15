"use client";

import { LayoutDashboard, Users, UserCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

const logo = PlaceHolderImages.find((img) => img.id === "logo");

const navLinks = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/clients",
    label: "Clientes",
    icon: Users,
  },
];

export function TopNav() {
  const pathname = usePathname();

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(`${path}/`);

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/80 shadow-xl border-b border-gray-200">
      <div className="w-full flex h-16 items-center px-4 md:px-6">
        {/* Logo a la izquierda */}
        <Link
          href="/dashboard"
          className="flex items-center gap-3 group transition-transform duration-300 ease-in-out hover:-translate-y-1 hover:scale-105 flex-shrink-0"
        >
          {logo && (
            <span className="relative flex items-center justify-center w-10 h-10 bg-gray-100 rounded-xl shadow-lg group-hover:scale-105 transition-transform duration-200">
              <Image
                src={logo.imageUrl}
                alt={logo.description}
                width={32}
                height={32}
                className="rounded-lg"
                data-ai-hint={logo.imageHint}
              />
            </span>
          )}
          <span className="font-extrabold text-xl tracking-tight text-gray-800 group-hover:text-primary group-hover:scale-105 transition-all duration-200 whitespace-nowrap">
            Plantilla de Pedidos
          </span>
        </Link>

        {/* Navegación CENTRADA */}
        <nav className="flex items-center gap-1 bg-gray-100/80 rounded-2xl px-2 py-1 shadow-inner backdrop-blur-sm mx-auto">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-xl px-4 py-2 text-base font-semibold transition-all duration-300 ease-in-out",
                isActive(href)
                  ? "bg-primary/10 text-primary shadow scale-105"
                  : "text-gray-700 hover:bg-primary/5 hover:text-primary scale-100 hover:-translate-y-1 hover:scale-105"
              )}
              style={{
                boxShadow: isActive(href)
                  ? "0 2px 12px 0 rgba(80,80,255,0.10)"
                  : undefined,
              }}
            >
              <Icon className="size-5 opacity-90" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Icono de usuario a la derecha */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center shadow-inner border border-gray-300">
            <UserCircle className="text-gray-400 w-7 h-7" />
          </div>
        </div>
      </div>
    </header>
  );
}
