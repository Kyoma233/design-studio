import { Button } from '@/platform/systems/studio/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/platform/systems/studio/components/dialog';
import { Input } from '@/platform/systems/studio/components/input';

export const Confirm = () => (
  <Dialog>
    <DialogTrigger render={<Button variant='outline' />}>Discard changes</DialogTrigger>
    <DialogContent showCloseButton={false}>
      <DialogHeader>
        <DialogTitle>要放弃你的更改吗？</DialogTitle>
        <DialogDescription>You have unsaved changes. They'll be lost if you leave.</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose render={<Button variant='outline' />}>Keep editing</DialogClose>
        <DialogClose render={<Button variant='destructive' />}>Discard</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export const WithField = () => (
  <Dialog>
    <DialogTrigger render={<Button variant='outline' />}>重命名</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>重命名原型</DialogTitle>
        <DialogDescription>Its link changes with its name.</DialogDescription>
      </DialogHeader>
      <Input defaultValue='Checkout flow' aria-label='名称' />
      <DialogFooter>
        <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
        <DialogClose render={<Button />}>重命名</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
