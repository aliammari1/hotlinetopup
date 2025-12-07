import { Menu } from 'lucide-react';

import { SideNav } from './SideNav';
import { Sheet, SheetClose, SheetContent, SheetTrigger } from './ui/sheet';

export const MobileNav = () => {
  return (
    <Sheet>
      <SheetTrigger className="pr-4 sm:hidden">
        <Menu />
      </SheetTrigger>

      <SheetContent side="right" className="w-32 bg-secondary p-0 pt-5">
        <SheetClose />
        <SideNav />
      </SheetContent>
    </Sheet>
  );
};
