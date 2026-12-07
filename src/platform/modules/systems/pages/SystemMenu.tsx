import { Fragment, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Delete02Icon,
  FileEditIcon,
  Folder01Icon,
  Link01Icon,
  Archive02Icon,
  ArchiveRestoreIcon,
  Copy01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  StarIcon,
} from '@hugeicons/core-free-icons';
import { menuGroups } from '@/platform/app/shell/menuGroups';
import { callModule, useMe } from '@/platform/app/data/files';
import { CONFIG } from '@/platform/app/data/config';
import { useManifest } from '@/platform/app/data/useManifest';
import { prototypeLink } from '@/platform/app/data/manifest';
import { Button } from '@/platform/systems/studio/components/button';
import { Input } from '@/platform/systems/studio/components/input';
import { toast } from '@/platform/systems/studio/components/toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/platform/systems/studio/components/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/platform/systems/studio/components/dropdown-menu';
import { beginSystemDeletion, finishSystemCreation } from './creationTransition';
import { canPerform } from '@/platform/core/permissions';
import { defaultSystemKey, getSystems, systemPath } from '#studio/systems';
const DEFAULT_SYSTEM = defaultSystemKey();
const SYSTEM_SPECS = getSystems();
import { systemFolder } from '@/platform/core/roots';

export const systemRequest = <T,>(action: string, system?: string, extra: object = {}) =>
  callModule<T>('systems', 'action', { action, system, ...extra });
type Action = {
  label: string;
  icon: typeof Link01Icon;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
};

export default function SystemMenu({
  system,
  variant = 'header',
}: {
  system: string;
  variant?: 'header' | 'card' | 'row';
}) {
  const navigate = useNavigate();
  const manifest = useManifest();
  const me = useMe();
  const spec = SYSTEM_SPECS[system];
  const local = import.meta.env.DEV && !!me;
  const admin = local && (CONFIG.usage === 'personal' || CONFIG.admins?.includes(me!));
  const maintain =
    local &&
    canPerform(
      CONFIG,
      me,
      me ? [me] : [],
      { kind: 'system', id: system, role: spec.role, status: spec.status },
      'rename',
    );
  const editable = admin && spec.role === 'prototype';
  const [dialog, setDialog] = useState<'rename' | 'archive' | 'restore' | 'delete' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const dependents = [...manifest.prototypes, ...Object.values(manifest.sections).flat()].filter(
    proto => proto.system === system || proto.rebuild?.targetSystemKey === system,
  );
  const archiveTargets = dependents.filter(proto => proto.status !== 'archived');
  const defaultArchive = dialog === 'archive' && system === DEFAULT_SYSTEM;

  async function run(action: string) {
    try {
      const result = await systemRequest<{ message?: string }>(action, system);
      // The configuration watcher refreshes this same URL with the new default.
      // Deliver confirmation after that refresh rather than competing with it.
      if (action === 'default')
        sessionStorage.setItem(
          'studio:system-action',
          JSON.stringify({ title: `${spec.label} is now the default system.` }),
        );
      else if (result.message) toast.add({ title: result.message });
    } catch (e) {
      toast.add({ type: 'error', title: (e as Error).message });
    }
  }
  async function openAction(action: 'archive' | 'restore' | 'delete') {
    setDialog(action);
    setError('');
    setAllowed(false);
    setChecking(true);
    if (action === 'archive' && system === DEFAULT_SYSTEM) {
      setChecking(false);
      return;
    }
    try {
      await systemRequest(`${action}-check`, system);
      setAllowed(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setChecking(false);
    }
  }
  async function save(name?: string, restorePrototypes = false) {
    if (busy) return;
    const action = dialog!;
    const previousUrl = location.href;
    setBusy(true);
    setError('');
    if (action === 'delete') {
      setDialog(null);
      beginSystemDeletion(spec.label, system);
    }
    try {
      // Keep reloads during a folder move or deletion on a stable route.
      if (action !== 'delete') await navigate({ to: '/systems' as never });
      await systemRequest<{ id: string; references: number }>(action, system, { name, restorePrototypes });
      sessionStorage.setItem(
        'studio:system-action',
        JSON.stringify({
          title:
            action === 'rename'
              ? '系统已重命名。引用已更新。'
              : action === 'archive'
                ? '系统及关联原型已存档。'
                : action === 'restore'
                  ? '系统已恢复。'
                  : '系统已删除。关联原型需要重建。',
        }),
      );
      // Deletion's configuration restart opens the updated index behind the transition.
      if (action === 'delete') return;
      window.location.assign(action === 'archive' ? '/systems' : systemPath(system));
    } catch (e) {
      if (action === 'delete') {
        window.history.replaceState(null, '', previousUrl);
        finishSystemCreation();
        setDialog('delete');
      }
      toast.add({ type: 'error', title: (e as Error).message });
      setError((e as Error).message);
      setBusy(false);
    }
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(
        new URL(import.meta.env.BASE_URL.replace(/\/$/, '') + systemPath(system), location.origin).href,
      );
      toast.add({ title: '链接已复制' });
    } catch {
      toast.add({ type: 'error', title: '无法复制链接。' });
    }
  }
  async function copyPath() {
    try {
      await navigator.clipboard.writeText(`src/${systemFolder(system)}/`);
      toast.add({ title: '路径已复制' });
    } catch {
      toast.add({ type: 'error', title: '无法复制路径。' });
    }
  }
  // Match prototype menus: reach it; change it; delete it, last and alone.
  const groups = menuGroups<Action>(
    spec.status === 'archived'
      ? [
          [editable && { label: '恢复', icon: ArchiveRestoreIcon, onSelect: () => void openAction('restore') }],
          [
            editable && {
              label: '删除',
              icon: Delete02Icon,
              onSelect: () => void openAction('delete'),
              destructive: true,
            },
          ],
        ]
      : [
          [
            local && { label: '在编辑器中打开', icon: FileEditIcon, onSelect: () => void run('open') },
            local && { label: '在 Finder 中显示', icon: Folder01Icon, onSelect: () => void run('reveal') },
            { label: '复制链接', icon: Link01Icon, onSelect: () => void copyLink() },
            local && { label: '复制路径', icon: Copy01Icon, onSelect: () => void copyPath() },
          ],
          [
            maintain && {
              label: '重命名',
              icon: PencilEdit02Icon,
              onSelect: () => {
                setError('');
                setDialog('rename');
              },
            },
            editable && {
              label: system === DEFAULT_SYSTEM ? '默认设计系统' : '设为默认',
              icon: StarIcon,
              disabled: system === DEFAULT_SYSTEM,
              onSelect: () => void run('default'),
            },
            editable && { label: '存档', icon: Archive02Icon, onSelect: () => void openAction('archive') },
          ],
          [
            editable && {
              label: '删除',
              icon: Delete02Icon,
              onSelect: () => void openAction('delete'),
              destructive: true,
            },
          ],
        ],
  );
  if (spec.status === 'archived' && !editable) return null;
  return (
    <div className={variant === 'card' ? 'absolute top-2 right-2' : undefined}>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Actions for ${spec.label}`}
          className={`inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring ${variant !== 'header' ? 'opacity-0 transition-opacity focus-visible:opacity-100 group-hover/card-wrap:opacity-100 group-focus-within/card-wrap:opacity-100 data-[popup-open]:opacity-100 [@media(hover:none)]:opacity-100' : ''}`}
        >
          <HugeiconsIcon icon={MoreHorizontalIcon} size={16} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='min-w-44'>
          {groups.map((group, index) => (
            <Fragment key={index}>
              {index > 0 && <DropdownMenuSeparator />}
              {group.map(action => (
                <DropdownMenuItem
                  key={action.label}
                  disabled={action.disabled}
                  variant={action.destructive ? 'destructive' : undefined}
                  onClick={() => setTimeout(action.onSelect)}
                >
                  <HugeiconsIcon icon={action.icon} />
                  {action.label}
                </DropdownMenuItem>
              ))}
            </Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog
        open={dialog !== null}
        onOpenChange={value => {
          if (!value && !busy) setDialog(null);
        }}
      >
        <DialogContent size={dialog === 'restore' ? 'lg' : 'sm'} showCloseButton={!busy}>
          {dialog === 'rename' ? (
            <form
              className='grid gap-4'
              onSubmit={event => {
                event.preventDefault();
                void save(String(new FormData(event.currentTarget).get('name') ?? ''));
              }}
            >
              <DialogHeader>
                <DialogTitle>重命名设计系统</DialogTitle>
                <DialogDescription>输入新名称。</DialogDescription>
              </DialogHeader>
              <label className='grid gap-1.5 text-sm font-medium'>
                名称
                <Input name='name' defaultValue={spec.label} required maxLength={120} autoFocus />
              </label>
              {error && (
                <p role='alert' className='text-sm text-destructive'>
                  {error}
                </p>
              )}
              <DialogFooter>
                <Button type='button' variant='outline' disabled={busy} onClick={() => setDialog(null)}>
                  取消
                </Button>
                <Button type='submit' disabled={busy}>
                  {busy ? '保存中…' : '保存'}
                </Button>
              </DialogFooter>
            </form>
          ) : dialog === 'archive' ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  {defaultArchive ? `${spec.label} is the default system` : `Archive ${spec.label}?`}
                </DialogTitle>
                <DialogDescription>
                  {defaultArchive
                    ? `Set another system as the default before archiving ${spec.label}.`
                    : 'Files stay in your repository. Archived items are excluded from deployment, and this system becomes unavailable for new prototypes.'}
                </DialogDescription>
              </DialogHeader>
              {!defaultArchive && (
                <>
                  {checking && (
                    <p role='status' className='text-sm text-muted-foreground'>
                      正在检查依赖
                    </p>
                  )}
                  {error && (
                    <p role='alert' className='text-sm text-destructive whitespace-pre-line'>
                      {error}
                    </p>
                  )}
                  {!error && archiveTargets.length > 0 && (
                    <div className='grid gap-2 text-sm'>
                      <p className='font-medium'>
                        Also archives {archiveTargets.length} {archiveTargets.length === 1 ? 'prototype' : 'prototypes'}
                      </p>
                      <ul className='max-h-48 list-disc overflow-auto pl-5'>
                        {archiveTargets.map(proto => (
                          <li key={`${proto.contributorKey}/${proto.id}`}>
                            <Link {...prototypeLink(proto)} className='underline'>
                              {proto.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
              <DialogFooter>
                <Button variant='outline' disabled={busy} onClick={() => setDialog(null)}>
                  {defaultArchive ? '关闭' : 'Cancel'}
                </Button>
                {!defaultArchive && (
                  <Button disabled={busy || checking || !allowed} onClick={() => void save()}>
                    {busy ? 'Archiving' : '存档设计系统'}
                  </Button>
                )}
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>
                  {dialog === 'restore' ? '恢复' : '删除'} {spec.label}?
                </DialogTitle>
                {dialog === 'restore' ? (
                  <DialogDescription>再次将此系统用于新原型。选择是否恢复随其一起归档的原型。</DialogDescription>
                ) : (
                  <DialogDescription render={<div />} className='space-y-3'>
                    <p>此操作将永久删除系统的文件。工作室无法撤销此操作。</p>
                    {dependents.length > 0 && (
                      <p>关联的原型会保留其文件，但除非使用其他系统重建，否则无法运行或部署。</p>
                    )}
                  </DialogDescription>
                )}
              </DialogHeader>
              {checking && (
                <p role='status' className='text-sm text-muted-foreground'>
                  正在检查设计系统依赖
                </p>
              )}
              {error && (
                <p role='alert' className='text-sm text-destructive whitespace-pre-line'>
                  {error}
                </p>
              )}
              {dependents.length > 0 && (
                <div className='grid gap-2 text-sm'>
                  <p>These prototypes depend on {spec.label}.</p>
                  <ul className='max-h-48 list-disc overflow-auto pl-5'>
                    {dependents.map(proto => (
                      <li key={`${proto.contributorKey}/${proto.id}`}>
                        <Link {...prototypeLink(proto)} className='underline'>
                          {proto.title}
                        </Link>
                        {proto.status === 'archived' ? ' (archived)' : ''}
                        {proto.rebuild?.targetSystemKey === system ? ' (pending rebuild)' : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <DialogFooter>
                {dialog === 'restore' ? (
                  <>
                    <Button
                      variant='outline'
                      disabled={busy || checking || !allowed}
                      onClick={() => void save(undefined, false)}
                    >
                      仅恢复设计系统
                    </Button>
                    <Button disabled={busy || checking || !allowed} onClick={() => void save(undefined, true)}>
                      {busy ? 'Restoring' : '恢复设计系统与原型'}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant='outline' disabled={busy} onClick={() => setDialog(null)}>
                      取消
                    </Button>
                    <Button
                      variant='destructive'
                      disabled={busy || checking || !allowed}
                      onClick={() => void save(undefined, false)}
                    >
                      {busy ? 'Working' : '删除设计系统'}
                    </Button>
                  </>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
