import { UserAvatarMenu } from '@/components/ui/UserAvatarMenu';
import DashboardBreadcrumb from '@/components/ui/DashboardBreadcrumb';
import { Toaster } from '@/components/ui/sonner';
import DashboardMobileNav from '@/components/DashboardMobileNav';
import DashbaordDesktopNav from '@/components/DashboardDesktopNav';
import { ThemeProvider } from '@/components/providers';
import { validateRequest } from '@/actions/auth-action';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await validateRequest();
  if (!user) {
    redirect('/login');
  }
  if (!user.isAdmin) {
    redirect('/');
  }
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <main className="flex min-h-screen w-full flex-col overflow-hidden bg-muted/40">
        <DashbaordDesktopNav />
        <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <DashboardMobileNav />
            <DashboardBreadcrumb />
            <UserAvatarMenu />
          </header>
          <main className="grid w-full flex-1 items-start gap-2 overflow-x-auto bg-muted/40 p-4 sm:px-6 sm:py-0 md:gap-4">
            {children}
          </main>
        </div>
      </main>
      <Toaster richColors />
    </ThemeProvider>
  );
}
