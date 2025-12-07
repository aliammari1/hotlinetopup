import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { Logo } from './icons';
import { NavItem } from './ui/NavItem';

import {
  LayoutDashboard,
  BarChart2,
  Settings,
  User,
  AlertCircle,
  CreditCard,
} from 'lucide-react';

const DashboardNavItems = [
  {
    href: '/dashboard',
    label: 'Tableau de bord',
    icon: <LayoutDashboard className="size-5" />,
  },
  {
    href: '/dashboard/client',
    label: 'Analyse des Reclamations des Clients',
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

export default function DashboardDesktopNav() {
  return (
    <TooltipProvider>
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
        <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
          <Tooltip>
            <TooltipTrigger asChild>
                <Link
                href="/dashboard"
                className="group flex size-9 shrink-0 items-center justify-center gap-2 rounded-full text-lg font-semibold md:text-base"
              >
                <Logo className="transition-all group-hover:scale-110" />
                <span className="sr-only">HotlineTopUp</span>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">HotlineTopUp</TooltipContent>
          </Tooltip>
          {DashboardNavItems.map((item) => (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>
                <NavItem href={item.href} label={item.label}>
                  {item.icon}
                </NavItem>
              </TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          ))}
        </nav>
        <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/dashboard/settings"
                className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:size-8"
              >
                <Settings className="size-5" />
                <span className="sr-only">Paramètres</span>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">Paramètres</TooltipContent>
          </Tooltip>
        </nav>
      </aside>
    </TooltipProvider>
  );
}
