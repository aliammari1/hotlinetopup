// 'use client';

// import * as React from 'react';
// import { TrashIcon } from '@radix-ui/react-icons';
// import { type Row } from '@tanstack/react-table';
// import { toast } from 'sonner';

// import { useMediaQuery } from '@/hooks/use-media-query';
// import { Button } from '@/components/ui/button';
// import {
//   Dialog,
//   DialogClose,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from '@/components/ui/dialog';
// import {
//   Drawer,
//   DrawerClose,
//   DrawerContent,
//   DrawerDescription,
//   DrawerFooter,
//   DrawerHeader,
//   DrawerTitle,
//   DrawerTrigger,
// } from '@/components/ui/drawer';
// import { Icons } from '@/components/icons';
// import { deleteItem } from '@/actions/users/delete-action';
// import { usePathname } from 'next/navigation';
// import { modelWithId } from '@/constants';
// import { Prisma } from '@prisma/client';

// interface DeleteDialogProps<T extends modelWithId>
//   extends React.ComponentPropsWithoutRef<typeof Dialog> {
//   items: Row<T>['original'][];
//   showTrigger?: boolean;
//   onSuccess?: () => void;
//   modelname:
//     | typeof Prisma.ModelName.User
//     | typeof Prisma.ModelName.Reclamation
//     | typeof Prisma.ModelName.Carterecharge;
// }

// export function DeleteDialog<T extends modelWithId>({
//   items,
//   showTrigger = true,
//   onSuccess,
//   modelname,
//   ...props
// }: DeleteDialogProps<T>) {
//   const [isDeletePending, startDeleteTransition] = React.useTransition();
//   const isDesktop = useMediaQuery('(min-width: 640px)');
//   const pathname = usePathname();
//   function onDelete() {
//     startDeleteTransition(async () => {
//       items.map(async (item: T) => {
//         const { error } = await deleteItem(modelname, item.id, pathname);
//         console.log('error: ', error);
//         if (error) {
//           toast.error(error);
//           return;
//         }
//       });
//       props.onOpenChange?.(false);
//       toast.success(`${modelname}s deleted`);
//       onSuccess?.();
//     });
//   }

//   if (isDesktop) {
//     return (
//       <Dialog {...props}>
//         {showTrigger ? (
//           <DialogTrigger asChild>
//             <Button variant="outline" size="sm">
//               <TrashIcon className="mr-2 size-4" aria-hidden="true" />
//               Delete ({items?.length})
//             </Button>
//           </DialogTrigger>
//         ) : null}
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Are you absolutely sure?</DialogTitle>
//             <DialogDescription>
//               This action cannot be undone. This will permanently delete your{' '}
//               <span className="font-medium">{items?.length}</span>
//               {items?.length === 1 ? ` ${modelname}` : ` ${modelname}s`} from
//               our servers.
//             </DialogDescription>
//           </DialogHeader>
//           <DialogFooter className="gap-2 sm:space-x-0">
//             <DialogClose asChild>
//               <Button variant="outline">Cancel</Button>
//             </DialogClose>
//             <Button
//               aria-label="Delete selected rows"
//               variant="destructive"
//               onClick={onDelete}
//               disabled={isDeletePending}
//             >
//               {isDeletePending && (
//                 <Icons.spinner
//                   className="mr-2 size-4 animate-spin"
//                   aria-hidden="true"
//                 />
//               )}
//               Delete
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     );
//   }

//   return (
//     <Drawer {...props}>
//       {showTrigger ? (
//         <DrawerTrigger asChild>
//           <Button variant="outline" size="sm">
//             <TrashIcon className="mr-2 size-4" aria-hidden="true" />
//             Delete ({items?.length})
//           </Button>
//         </DrawerTrigger>
//       ) : null}
//       <DrawerContent>
//         <DrawerHeader>
//           <DrawerTitle>Are you absolutely sure?</DrawerTitle>
//           <DrawerDescription>
//             This action cannot be undone. This will permanently delete your{' '}
//             <span className="font-medium">{items?.length}</span>
//             {items?.length === 1 ? ` ${modelname}` : ` ${modelname}s`} from our
//             servers.
//           </DrawerDescription>
//         </DrawerHeader>
//         <DrawerFooter className="gap-2 sm:space-x-0">
//           <DrawerClose asChild>
//             <Button variant="outline">Cancel</Button>
//           </DrawerClose>
//           <Button
//             aria-label="Delete selected rows"
//             variant="destructive"
//             onClick={onDelete}
//             disabled={isDeletePending}
//           >
//             {isDeletePending && (
//               <Icons.spinner
//                 className="mr-2 size-4 animate-spin"
//                 aria-hidden="true"
//               />
//             )}
//             Delete
//           </Button>
//         </DrawerFooter>
//       </DrawerContent>
//     </Drawer>
//   );
// }
