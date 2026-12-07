// What each kind of "新建" in the system content is called, and how it looks in a menu. What can be made
// where is src/platform/modules/systems/content/rules.ts.
import { File01Icon, FolderAddIcon, MagicWand01Icon } from '@hugeicons/core-free-icons';
import type { NewKind } from '@/platform/modules/systems/content/rules';

export const NEW_KINDS: Record<NewKind, { label: string; icon: typeof File01Icon }> = {
  document: { label: '新建文档', icon: File01Icon },
  folder: { label: '新建文件夹', icon: FolderAddIcon },
  skill: { label: '新技能', icon: MagicWand01Icon },
  file: { label: '新建文件', icon: File01Icon },
};
