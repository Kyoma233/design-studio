import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { callModule, useMe } from '@/platform/app/data/files';
import { CONFIG } from '@/platform/app/data/config';
import { Button } from '@/platform/systems/studio/components/button';
import { Input } from '@/platform/systems/studio/components/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/platform/systems/studio/components/dialog';
import { beginSystemCreation, finishSystemCreation, openCreatedSystem } from './creationTransition';

export default function NewSystemButton() {
  const me = useMe();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [draftName, setDraftName] = useState('');
  if (!import.meta.env.DEV || !me || (CONFIG.usage !== 'personal' && !CONFIG.admins?.includes(me))) return null;
  async function create(form: FormData) {
    if (saving) return;
    setSaving(true);
    setError('');
    setOpen(false);
    const name = String(form.get('name') ?? '').trim();
    beginSystemCreation(name);
    try {
      const { studioId } = await callModule<{ id: string; studioId: string }>('systems', 'create', { name });
      openCreatedSystem(studioId);
    } catch (e) {
      finishSystemCreation();
      setError((e as Error).message);
      setSaving(false);
      setOpen(true);
    }
  }
  return (
    <>
      <Button
        onClick={() => {
          setError('');
          setDraftName('');
          setOpen(true);
        }}
      >
        <HugeiconsIcon icon={Add01Icon} data-icon='inline-start' />
        新建设计系统
      </Button>
      <Dialog
        open={open}
        onOpenChange={value => {
          if (!saving) setOpen(value);
        }}
      >
        <DialogContent>
          <form
            onSubmit={event => {
              event.preventDefault();
              void create(new FormData(event.currentTarget));
            }}
            className='grid gap-4'
          >
            <DialogHeader>
              <DialogTitle>新建设计系统</DialogTitle>
              <DialogDescription>
                为你的组件、主题、资源和指南创建一个位置。然后让你的智能体进行设置。
              </DialogDescription>
            </DialogHeader>
            <label className='grid gap-1.5 text-sm font-medium'>
              名称
              <Input
                name='name'
                value={draftName}
                onChange={event => setDraftName(event.target.value)}
                required
                maxLength={120}
                autoFocus
                placeholder='你的产品'
              />
            </label>
            {error && (
              <p role='alert' className='text-sm text-destructive'>
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type='button' variant='outline' disabled={saving} onClick={() => setOpen(false)}>
                取消
              </Button>
              <Button type='submit' disabled={saving}>
                {saving ? '创建中…' : '创建'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
