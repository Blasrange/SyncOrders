'use client';

import { LayoutDashboard, Users } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

const logo = PlaceHolderImages.find((img) => img.id === 'logo');

const navLinks = [
  { 
    href: '/dashboard', 
    label: 'Dashboard', 
    icon: LayoutDashboard 
  },
  { 
    href: '/clients', 
    label: 'Clientes', 
    icon: Users 
  },
];

export function TopNav() {
  const pathname = usePathname();
  
  const isActive = (path: string) => 
    pathname === path || pathname.startsWith(`${path}/`);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container flex h-16 items-center px-4 md:px-6">
        <Link 
          href="/dashboard" 
          className="flex items-center gap-2 mr-6"
        >
          {logo && (
            <Image 
              src={logo.imageUrl}
              alt={logo.description}
              width={32}
              height={32}
              className="rounded-lg"
              data-ai-hint={logo.imageHint}
            />
          )}
          <span className="font-semibold text-lg text-foreground">
            WMS Orders
          </span>
        </Link>
        
        <nav className="flex items-center space-x-2">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link 
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary',
                isActive(href) 
                  ? 'bg-secondary' 
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}