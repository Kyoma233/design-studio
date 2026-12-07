import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/platform/systems/studio/components/context-menu';

export const RightClick = () => (
  <ContextMenu>
    <ContextMenuTrigger className='flex h-24 w-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground'>
      Right-click here
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem>
        重命名<ContextMenuShortcut>F2</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem>复制链接</ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem variant='destructive'>Move to Trash</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
