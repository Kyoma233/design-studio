import { Link } from '@tanstack/react-router';
import type { PlatformReferenceGroup } from '@/platform/app/data/types';
import { markdownPath } from './referenceLinks';
export const referenceHref = (source: string) => markdownPath(source);

export function AboutReference({ source, group }: { source: string; group?: PlatformReferenceGroup }) {
  const related = group?.references.find(ref => ref.source === source)?.related ?? [];
  return (
    <details className='mt-10 border-t border-border pt-4 text-sm'>
      <summary className='cursor-pointer text-muted-foreground'>关于此上下文</summary>
      <p className='mt-4 break-words font-mono text-xs text-muted-foreground'>src{source}</p>
      <p className='mt-3 text-muted-foreground'>
        此源文件负责其描述的技术行为。在相关任务中，上下文和技能会参考它。可用并不意味着智能体已阅读过它。
      </p>
      {Boolean(related.length) && (
        <>
          <p className='mt-4 font-medium'>相关操作说明与意图</p>
          <ul className='mt-2 space-y-2'>
            {related.map(link => (
              <li key={link.href}>
                <Link to={link.href as never} className='underline underline-offset-4'>
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
