import { validateRequest } from '@/actions/auth-action';
import { ClientNavigationMenu } from '@/components/NavigationMenu';
import { UserAvatarMenu } from '@/components/ui/UserAvatarMenu';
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
  if (user.isAdmin) {
    redirect('/dashboard/users');
  }
  return (
    <>
      <ClientNavigationMenu>
        <UserAvatarMenu />
      </ClientNavigationMenu>
      {children}
    </>
  );
}
