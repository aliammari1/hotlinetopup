'use client';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function DashboardBreadcrumb() {
  const pathname = usePathname();
  const pathnames = pathname.split('/');
  let pagename = pathnames[pathnames.length - 1];
  switch (pagename) {
    case 'dashboard':
    case 'users':
    case 'reclamations':
    case 'cartes-des-recharges':
      pagename = pagename.replaceAll('-', ' ');
      pagename = pagename[0].toUpperCase() + pagename.slice(1);
      break;
    default:
      return null;
  }
  return (
    <Breadcrumb className="hidden md:flex">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="#">Dashboard</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="#">{pagename}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>All {pagename}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
