// Confirms deleting a prototype you own, in dev. The whole folder goes to the Trash
// (src/platform/node/build/vite-files-plugin.js), and the app goes back to the Prototypes page.
import { useState } from 'react';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { deletePrototype } from '#studio/data';
import type { PrototypeInfo } from '@/platform/app/data/types';
import { toast } from '@/platform/systems/studio/components/toast';
import { Button } from '@/platform/systems/studio/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/platform/systems/studio/components/dialog';

type Props = { proto: PrototypeInfo; open: boolean; onOpenChange: (open: boolean) => void };

export default function DeletePrototypeDialog({ proto, open, onOpenChange }: Props) {
  const router = useRouter();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    setDeleting(true);
    setError(null);
    try {
      await deletePrototype(proto);
      onOpenChange(false);
      // Keep index filters in place. Leave an open prototype before invalidating it.
      if (router.state.location.pathname !== '/prototypes') await navigate({ to: '/prototypes' as never });
      toast.add({ title: `Moved “${proto.title}” to the Trash` });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={o => {
        setError(null);
        onOpenChange(o);
      }}
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Delete “{proto.title}”?</DialogTitle>
          <DialogDescription>
            其中的所有内容都会移至“废纸篓”，你可以在那里将其恢复。在你恢复之前，其链接将无法使用。
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p role='alert' className='text-sm text-destructive'>
            {error}
          </p>
        )}
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button variant='destructive' disabled={deleting} onClick={remove}>
            {deleting ? 'Deleting' : '删除原型'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
