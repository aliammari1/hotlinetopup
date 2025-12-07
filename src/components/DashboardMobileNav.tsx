'use client';
import {
  AlertCircle,
  BarChart2,
  CreditCard,
  LayoutDashboard,
  Package2,
  PanelLeft,
  User,
} from 'lucide-react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { Logo } from './icons';

const DashboardNavItems = [
  {
    href: '/dashboard',
    label: 'Tableau de bord',
    icon: <LayoutDashboard className="size-5" />,
  },
  {
    href: '/dashboard/client',
    label: 'Analyse des Réclamations Clients',
    icon: <BarChart2 className="size-5" />,
  },
  {
    href: '/dashboard/users',
    label: 'Utilisateurs',
    icon: <User className="size-5" />,
  },
  {
    href: '/dashboard/reclamations',
    label: 'Réclamations',
    icon: <AlertCircle className="size-5" />,
  },
  {
    href: '/dashboard/cartes-des-recharges',
    label: 'Cartes de recharge',
    icon: <CreditCard className="size-5" />,
  },
];

export default function DashboardMobileNav() {
  const pathname = usePathname();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size="icon" variant="outline" className="sm:hidden">
          <PanelLeft className="size-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="sm:max-w-xs">
        <nav className="grid gap-6 text-lg font-medium">
          <Link
            href="#"
            className="group flex size-10 shrink-0 items-center justify-center gap-2 rounded-full text-lg font-semibold text-primary-foreground md:text-base"
          >
            <Logo className="transition-all group-hover:scale-110" />
            <span className="sr-only">HotlineTopUp</span>
          </Link>
          {DashboardNavItems.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={clsx(
                'flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground',
                {
                  'text-foreground text-white': pathname === link.href,
                },
              )}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
