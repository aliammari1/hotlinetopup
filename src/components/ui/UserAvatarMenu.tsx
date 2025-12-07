import Image from 'next/image';
import Link from 'next/link';

import { logout, validateRequest } from '@/actions/auth-action';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { redirect } from 'next/navigation';

export async function UserAvatarMenu({
  className,
}: { className?: string } = {}) {
  // TODO use ui-avatars to modify the picture
  const { user } = await validateRequest();
  if (!user) redirect('/login');
  return (
    <div className={className ? className : 'absolute right-5'}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="overflow-hidden rounded-full"
          >
            <Image
              src={`https://ui-avatars.com/api/?name=${user?.nom}+${user?.prenom}`}
              width={36}
              height={36}
              alt="Avatar"
              className="overflow-hidden rounded-full"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <Link href={user.isAdmin ? '/dashboard/settings' : '/settings'}>
            <DropdownMenuItem>Settings</DropdownMenuItem>
          </Link>
          <DropdownMenuSeparator />
          {user ? (
            <DropdownMenuItem>
              <form
                action={async () => {
                  'use server';
                  await logout();
                }}
              >
                <button type="submit">Sign Out</button>
              </form>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem>
              <Link href="/login">Sign In</Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
