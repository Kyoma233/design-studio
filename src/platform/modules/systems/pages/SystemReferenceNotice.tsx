import { getSystems } from '#studio/systems';
const SYSTEM_SPECS = getSystems();
import { systemFolder } from '@/platform/core/roots';
import { Button } from '@/platform/systems/studio/components/button';
import { toast } from '@/platform/systems/studio/components/toast';
export default function SystemReferenceNotice({ system }: { system: string }) {
  const files = SYSTEM_SPECS[system].renameReview;
  if (!files?.length) return null;
  return (
    <aside className='mb-6 rounded-md border bg-muted/40 p-4 text-sm' aria-label='待审阅的引用'>
      <p className='font-medium'>部分引用需要审核</p>
      <p className='mt-1 text-muted-foreground'>该系统已更名。你的智能体应检查这些文件中剩余的引用。</p>
      <ul className='my-2 list-disc pl-5'>
        {files.map(file => (
          <li key={file}>{file}</li>
        ))}
      </ul>
      <Button
        size='sm'
        variant='outline'
        onClick={() =>
          void navigator.clipboard
            .writeText(
              `Review remaining references after renaming the system to ${system}. Read AGENTS.md and src/${systemFolder(system)}/AGENTS.md. Check these files: ${files.join(', ')}. Repair relevant links without changing external source URLs. Verify the build, then clear renameReview in src/systems/${system}/system.ts.`,
            )
            .then(
              () => toast.add({ title: '清理说明已复制' }),
              () => toast.add({ type: 'error', title: '无法复制说明。' }),
            )
        }
      >
        复制清理说明
      </Button>
    </aside>
  );
}
