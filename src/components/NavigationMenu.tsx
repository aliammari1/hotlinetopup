'use client';
import * as React from 'react';
import Link from 'next/link';
import { UserAvatarMenu } from './ui/UserAvatarMenu';
import { Menu, Package2 } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Button } from './ui/button';
import clsx from 'clsx';
import { usePathname } from 'next/navigation';
import { Logo } from './icons';

const navList: { title: string; href: string }[] = [
  {
    title: 'Ajouter une réclamation',
    href: '/',
  },
  {
    title: 'Liste des réclamations',
    href: '/reclamations',
  },
  {
    title: 'Clients traités',
    href: '/client',
  },
  {
    title: 'Paramètres',
    href: '/settings',
  },
];

export function ClientNavigationMenu({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <Link
          href="/"
          className={`${'flex items-center gap-2 text-lg font-semibold md:text-base'}`}
        >
          <Logo />
          <span className={'sr-only'}>Home</span>
        </Link>
        {navList.map((link, index) => (
          <Link
            key={index}
            href={link.href}
            className={`${'text-muted-foreground transition-colors hover:text-foreground'}`}
          >
            <span>{link.title}</span>
          </Link>
        ))}
      </nav>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <nav className="grid gap-6 text-lg font-medium">
            <Link
              href="#"
              className="flex items-center gap-2 text-lg font-semibold"
            >
              <Package2 className="h-6 w-6" />
              <span className="sr-only">Acme Inc</span>
            </Link>
            {navList.map((link, index) => (
              <Link
                key={index}
                href={link.href}
                className={clsx('text-muted-foreground hover:text-foreground', {
                  'text-foreground text-white': pathname === link.href,
                })}
              >
                {link.title}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        {children}
      </div>
    </header>
  );
}
