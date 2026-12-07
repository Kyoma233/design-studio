import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { duplicatePrototype } from '#studio/data';
import { findPrototype, prototypeLink } from '@/platform/app/data/manifest';
import type { PrototypeInfo } from '@/platform/app/data/types';
import { getSystems } from '#studio/systems';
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

export const systemLabel = (id: string | null) =>
  id === null ? '无系统 — 自定义样式' : (ACTIVE_PROTOTYPE_SYSTEMS[id]?.label ?? id);

type Props = { proto: PrototypeInfo; open: boolean; onOpenChange: (open: boolean) => void };
export default function DuplicatePrototypeDialog({ proto, open, onOpenChange }: Props) {
  const navigate = useNavigate();
  const [title, setTitle] = useState(`${proto.title} copy`);
  const [system, setSystem] = useState(proto.system ?? '__none');
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const target = system === '__none' ? null : system;
  const rebuild = target !== proto.system;

  async function submit() {
    if (rebuild && !confirming) {
      setConfirming(true);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const result = await duplicatePrototype(proto, { title, system: target });
      onOpenChange(false);
      const copied = findPrototype(result.manifest, proto.contributorKey, result.prototype);
      if (!copied) throw new Error('The copy is missing from the inventory.');
      await navigate(prototypeLink(copied));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (!saving) onOpenChange(next);
      }}
    >
      <DialogContent>
        <form action={submit} className='grid gap-4'>
          <DialogHeader>
            <DialogTitle>{confirming ? '为设计系统重建创建一个副本？' : '创建原型副本'}</DialogTitle>
            <DialogDescription>
              {confirming ? '原始原型保持不变。重建副本需要你的编码智能体。' : '创建一个独立的副本以探索其他方向。'}
            </DialogDescription>
          </DialogHeader>
          {confirming ? (
            <div className='grid gap-3 text-sm'>
              <p>
                <strong>{title}</strong>
                <br />
                {systemLabel(proto.system)} → {systemLabel(target)}
              </p>
              <p>组件和样式通常无法直接转换。你的智能体需要重建副本，部分细节或行为可能会发生变化。</p>
              <p>在重建完成前，副本将保留其当前系统。你可以从其侧边栏复制重建说明。</p>
            </div>
          ) : (
            <>
              <label className='grid gap-1.5 text-sm font-medium'>
                标题
                <Input value={title} onChange={e => setTitle(e.target.value)} required autoFocus />
              </label>
              <div className='grid gap-1.5'>
                <label id='duplicate-system-label' className='text-sm font-medium'>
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
                  <SelectTrigger aria-labelledby='duplicate-system-label' className='w-full'>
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
                  {rebuild
                    ? '选择不同的设计系统会创建一个副本，供你的智能体重建。这不会转换现有代码。'
                    : '复制现有的制品、组件和样式。'}
                </p>
              </div>
            </>
          )}
          {error && (
            <p role='alert' className='text-sm text-destructive'>
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              disabled={saving}
              onClick={() => (confirming ? setConfirming(false) : onOpenChange(false))}
            >
              {confirming ? '返回' : '取消'}
            </Button>
            <Button type='submit' disabled={saving || !title.trim()}>
              {saving ? '创建中…' : confirming ? '创建重建副本' : rebuild ? '继续' : '创建副本'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
