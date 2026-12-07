// "新原型" on the Prototypes page, in dev: the same as pnpm new, from the app.
// It creates the folder in your space (src/platform/modules/prototypes/node/create.js) and opens it.
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { createPrototype, useMe } from '#studio/data';
import { findPrototype, prototypeLink } from '@/platform/app/data/manifest';
import { defaultSystemKey, getSystems } from '#studio/systems';
const DEFAULT_SYSTEM = defaultSystemKey();
const ACTIVE_PROTOTYPE_SYSTEMS = getSystems({ role: 'prototype', status: 'active' });
import { Button } from '@/platform/systems/studio/components/button';
import { Input } from '@/platform/systems/studio/components/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/platform/systems/studio/components/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/platform/systems/studio/components/dialog';

export default function NewPrototypeButton() {
  // Dev only: in the build, this is false and the rest is left out of the deployed site.
  if (!import.meta.env.DEV) return null;
  return <NewPrototype />;
}

function NewPrototype() {
  const me = useMe();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [system, setSystem] = useState(DEFAULT_SYSTEM);
  // Only while the app runs locally, for contributors.
  if (!me) return null;

  async function create(form: FormData) {
    setSaving(true);
    setError(null);
    try {
      const result = await createPrototype(String(form.get('title') ?? ''), system === '__none' ? null : system);
      setOpen(false);
      const created = findPrototype(result.manifest, result.contributor, result.prototype);
      if (!created) throw new Error('The new prototype is missing from the inventory.');
      navigate(prototypeLink(created));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Button
        onClick={() => {
          setSystem(DEFAULT_SYSTEM);
          setOpen(true);
        }}
      >
        <HugeiconsIcon icon={Add01Icon} data-icon='inline-start' /> 新原型
      </Button>
      <Dialog
        open={open}
        onOpenChange={o => {
          setError(null);
          setOpen(o);
        }}
      >
        <DialogContent>
          <form key={String(open)} action={create} className='grid gap-4'>
            <DialogHeader>
              <DialogTitle>新原型</DialogTitle>
              <DialogDescription>为你的创意命名并选择其设计系统。</DialogDescription>
            </DialogHeader>
            <label className='grid gap-1.5 text-sm font-medium'>
              标题
              <Input name='title' required autoFocus placeholder='智能体配置' />
            </label>
            <div className='grid gap-1.5'>
              <label id='prototype-system-label' className='text-sm font-medium'>
                设计系统
              </label>
              <Select
                items={[
                  ...Object.entries(ACTIVE_PROTOTYPE_SYSTEMS).map(([value, spec]) => ({ value, label: spec.label })),
                  { value: '__none', label: '无系统 — 自定义样式' },
                ]}
                value={system}
                onValueChange={value => {
                  if (value) setSystem(value);
                }}
              >
                <SelectTrigger aria-labelledby='prototype-system-label' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ACTIVE_PROTOTYPE_SYSTEMS).map(([id, spec]) => (
                    <SelectItem key={id} value={id}>
                      {spec.label}
                    </SelectItem>
                  ))}
                  <SelectItem value='__none'>无系统 — 自定义样式</SelectItem>
                </SelectContent>
              </Select>
              <p className='text-xs text-muted-foreground'>
                {system === '__none'
                  ? '从你自己的组件和 CSS 开始。未分配任何现有的设计系统库或主题。'
                  : '为此原型提供组件、样式和指导。'}
              </p>
            </div>
            {error && (
              <p role='alert' className='text-sm text-destructive'>
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => setOpen(false)}>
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
