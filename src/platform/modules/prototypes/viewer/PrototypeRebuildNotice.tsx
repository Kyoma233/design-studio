import type { PrototypeInfo } from '@/platform/app/data/types';
import { repoPath } from '@/platform/app/data/files';
import { systemFolder } from '@/platform/core/roots';
import { Button } from '@/platform/systems/studio/components/button';
import { toast } from '@/platform/systems/studio/components/toast';
import { systemLabel } from './DuplicatePrototypeDialog';

export default function PrototypeRebuildNotice({ proto }: { proto: PrototypeInfo }) {
  const request = proto.rebuild;
  if (proto.systemMissing)
    return (
      <div className='mb-3 rounded-md border bg-sidebar-accent/40 p-2.5 text-sm'>
        <p className='font-medium'>设计系统已删除</p>
        <p className='mt-1 text-muted-foreground'>
          {proto.systemMissing.label} is unavailable. Documents, diagrams and canvas scenes remain readable locally.
          Rebuild the system-dependent views before publishing this prototype.
        </p>
        <Button
          size='sm'
          variant='outline'
          className='mt-2'
          onClick={() =>
            void navigator.clipboard
              .writeText(
                `Rebuild ${repoPath(proto, '')} with an active system I select. Its ${proto.systemMissing!.label} system was deleted. Preserve independent documents, diagrams and canvas scenes unless their content needs revision. Read AGENTS.md and the build-prototype skill. Migrate system-dependent components, theme and meta.json systemId together. Remove systemMissing only after validation and visual review.`,
              )
              .then(
                () => toast.add({ title: '重建说明已复制' }),
                () => toast.add({ type: 'error', title: '无法复制说明。' }),
              )
          }
        >
          复制重建说明
        </Button>
      </div>
    );
  if (!request) return null;
  async function copy() {
    const target = request!.targetSystemKey;
    const prompt = `Rebuild the prototype at ${repoPath(proto, '')} using ${systemLabel(target)} (${JSON.stringify(target)}).
Read the repository AGENTS.md and build-prototype skill first. This is a separate exploration copied from ${request!.sourcePath} (prototype ID ${request!.sourcePrototypeId}); preserve the original and work only in the copy.
The copy is currently assigned to ${systemLabel(proto.system)}. Its requested target is recorded in meta.json as rebuild.targetSystemId; this has not converted its code.
${target === null ? '使用本地组件和 CSS，无需导入共享设计系统库或主题。' : `Read src/${systemFolder(target)}/AGENTS.md and the relevant system guidance. Reconstruct the copy with its components and styles.`}
Preserve independent documents, diagrams and canvas scenes unless their content needs revision. Migrate the system-dependent implementation and meta.json systemId assignment together to ${JSON.stringify(request!.targetSystemId)}. Preserve intent, flows and behavior, and explain differences that cannot translate. Verify the build and review the rendered views. Remove the rebuild field only when the migration is complete.`;
    try {
      await navigator.clipboard.writeText(prompt);
      toast.add({ title: '重建说明已复制。请将其粘贴到你的编码智能体中。' });
    } catch {
      toast.add({ type: 'error', title: '无法复制重建说明。' });
    }
  }
  return (
    <div className='mb-3 rounded-md border bg-sidebar-accent/40 p-2.5 text-xs'>
      <p className='font-medium'>需要重建</p>
      <p className='mt-1 text-muted-foreground'>
        Target: {systemLabel(request.targetSystemKey)}. The current system stays assigned until your agent rebuilds this
        copy.
      </p>
      {import.meta.env.DEV && (
        <Button size='sm' variant='outline' className='mt-2 h-7 text-xs' onClick={copy}>
          复制重建说明
        </Button>
      )}
    </div>
  );
}
