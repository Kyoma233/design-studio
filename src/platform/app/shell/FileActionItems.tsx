import { HugeiconsIcon } from '@hugeicons/react';
import { Copy01Icon, FileEditIcon, Folder01Icon, Link01Icon, SourceCodeIcon } from '@hugeicons/core-free-icons';
import { shortcutLabel } from './artifactShortcuts';
import { ContextMenuItem, ContextMenuShortcut } from '@/platform/systems/studio/components/context-menu';
import { toast } from '@/platform/systems/studio/components/toast';

// Shared non-destructive actions for system content, prototype, and documentation files.
export function FileActionItems({
  path,
  href,
  edit,
  sourceLabel = '编辑源码',
  sourceShortcut = false,
  open,
  reveal,
}: {
  path: string;
  href?: string;
  edit?: () => void;
  sourceLabel?: string;
  sourceShortcut?: boolean;
  open?: () => void;
  reveal?: () => void | Promise<unknown>;
}) {
  const run = (action: () => unknown) =>
    setTimeout(() => {
      Promise.resolve()
        .then(action)
        .catch(error => toast.add({ type: 'error', title: error instanceof Error ? error.message : '文件操作失败。' }));
    });
  const copy = async (value: string, title: string) => {
    await navigator.clipboard.writeText(value);
    toast.add({ title });
  };
  return (
    <>
      {edit && (
        <ContextMenuItem onClick={() => run(edit)}>
          <HugeiconsIcon icon={SourceCodeIcon} /> {sourceLabel}
          {sourceShortcut && <ContextMenuShortcut>{shortcutLabel('source')}</ContextMenuShortcut>}
        </ContextMenuItem>
      )}
      {open && (
        <ContextMenuItem onClick={() => run(open)}>
          <HugeiconsIcon icon={FileEditIcon} /> 在编辑器中打开
        </ContextMenuItem>
      )}
      {reveal && (
        <ContextMenuItem onClick={() => run(reveal)}>
          <HugeiconsIcon icon={Folder01Icon} /> 在 Finder 中显示
        </ContextMenuItem>
      )}
      {href && (
        <ContextMenuItem onClick={() => run(() => copy(href, '链接已复制'))}>
          <HugeiconsIcon icon={Link01Icon} /> 复制链接
        </ContextMenuItem>
      )}
      <ContextMenuItem onClick={() => run(() => copy(path, '路径已复制'))}>
        <HugeiconsIcon icon={Copy01Icon} /> 复制路径
      </ContextMenuItem>
    </>
  );
}
