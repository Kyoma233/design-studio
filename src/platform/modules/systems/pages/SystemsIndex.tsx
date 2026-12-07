import { systemPath } from '#studio/systems';

import { useEffect } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Search01Icon, Shapes01Icon } from '@hugeicons/core-free-icons';
import { ArchivedHeading, Collection, ViewToggle } from '@/platform/app/items/Collection';
import { CollectionCard } from '@/platform/app/items/CollectionCard';
import { ItemRow } from '@/platform/app/items/ItemRow';
import { useManifest } from '@/platform/app/data/useManifest';
import { systemUsage } from '@/platform/app/data/manifest';
import type { SystemIntro } from '@/platform/app/data/types';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/platform/systems/studio/components/input-group';
import { Badge } from '@/platform/systems/studio/components/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/platform/systems/studio/components/tooltip';
import { systemFolder } from '@/platform/core/roots';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/platform/systems/studio/components/empty';
import { defaultSystemKey, getSystems } from '#studio/systems';
const DEFAULT_SYSTEM = defaultSystemKey();
const SYSTEM_SPECS = getSystems();
import { finishSystemDeletion } from './creationTransition';
import SystemActionToast from './SystemActionToast';
import SystemMenu from './SystemMenu';
import NewSystemButton from './NewSystemDialog';

const intros = import.meta.glob<{ default: SystemIntro }>(['/platform/systems/*/intro.tsx', '/systems/*/intro.tsx'], {
  eager: true,
});
export default function SystemsIndex() {
  const manifest = useManifest();
  useEffect(() => {
    if (import.meta.env.DEV) finishSystemDeletion(SYSTEM_SPECS, manifest.systems);
  }, [manifest]);
  const navigate = useNavigate();
  const { q = '' } = useSearch({ strict: false }) as { q?: string };
  const setSearch = (value: string) =>
    void navigate({ to: '/systems' as never, search: { q: value || undefined } as never, replace: true });
  const items = Object.entries(SYSTEM_SPECS)
    .map(([id, spec]) => {
      const intro = intros[`/${systemFolder(id)}/intro.tsx`]?.default;
      return {
        id,
        spec,
        description:
          intro?.summary ??
          (spec.role === 'platform' ? 'Design Studio 界面工具包。' : '用于你原型的组件、主题、资源和指南。'),
      };
    })
    .sort(
      (a, b) =>
        Number(a.spec.role === 'platform') - Number(b.spec.role === 'platform') ||
        Number(b.id === DEFAULT_SYSTEM) - Number(a.id === DEFAULT_SYSTEM) ||
        a.spec.label.localeCompare(b.spec.label),
    );
  const filtered = items.filter(item =>
    [item.id, item.spec.label, item.description, item.id === DEFAULT_SYSTEM ? '默认' : ''].some(value =>
      value.toLowerCase().includes(q.trim().toLowerCase()),
    ),
  );
  const systemBadge = (item: (typeof items)[number]) =>
    item.spec.role === 'platform' ? (
      <Tooltip>
        <TooltipTrigger render={<Badge variant='secondary' tabIndex={0} className='cursor-help' />}>
          平台
        </TooltipTrigger>
        <TooltipContent>为 Design Studio 的界面提供动力。平台必需功能，无法用于原型。</TooltipContent>
      </Tooltip>
    ) : item.id === DEFAULT_SYSTEM ? (
      <Badge variant='secondary'>默认</Badge>
    ) : undefined;
  const usage = (item: (typeof items)[number]) => {
    if (item.spec.role !== 'prototype') return undefined;
    const count = systemUsage(manifest.prototypes, item.id).count;
    return `被 ${count} 个原型使用`;
  };
  const active = filtered.filter(item => item.spec.status === 'active');
  const archived = filtered.filter(item => item.spec.status === 'archived');
  const collection = (entries: typeof items) => (
    <Collection
      items={entries}
      keyOf={item => item.id}
      card={item => (
        <CollectionCard
          link={{ to: systemPath(item.id) }}
          icon={Shapes01Icon}
          archived={item.spec.status === 'archived'}
          title={
            <span className='flex min-h-5 items-center gap-2'>
              <span>{item.spec.label}</span>
              {systemBadge(item)}
            </span>
          }
          description={item.description}
          meta={usage(item)}
          menu={<SystemMenu system={item.id} variant='card' />}
        />
      )}
      row={item => (
        <ItemRow
          link={{ to: systemPath(item.id) }}
          icon={Shapes01Icon}
          archived={item.spec.status === 'archived'}
          title={item.spec.label}
          meta={
            <span className='flex items-center gap-2'>
              {systemBadge(item)}
              {usage(item)}
            </span>
          }
          menu={<SystemMenu system={item.id} variant='row' />}
        />
      )}
    />
  );
  return (
    <main className='mx-auto w-full max-w-5xl px-6 pt-12 pb-8'>
      <SystemActionToast />
      <header className='mb-6'>
        <h1 className='text-2xl font-semibold tracking-tight text-foreground'>设计系统</h1>
        <div className='mt-0.5 flex flex-wrap items-center justify-between gap-4'>
          <p className='min-w-0 text-sm leading-8 text-muted-foreground'>你的原型由什么构建。</p>
          <div className='flex flex-wrap items-center gap-2 max-sm:w-full max-sm:flex-nowrap'>
            <form
              role='search'
              onSubmit={event => event.preventDefault()}
              className='w-56 shrink-0 max-sm:w-auto max-sm:min-w-0 max-sm:flex-1'
            >
              <InputGroup>
                <InputGroupAddon>
                  <HugeiconsIcon icon={Search01Icon} />
                </InputGroupAddon>
                <InputGroupInput
                  aria-label='搜索设计系统'
                  placeholder='搜索'
                  value={q}
                  onChange={event => setSearch(event.target.value)}
                />
                {q && (
                  <InputGroupAddon align='inline-end'>
                    <InputGroupButton size='icon-xs' aria-label='清除搜索' onClick={() => setSearch('')}>
                      <HugeiconsIcon icon={Cancel01Icon} />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            </form>
            <ViewToggle />
            <NewSystemButton />
          </div>
        </div>
      </header>
      {filtered.length ? (
        <>
          {active.length > 0 && collection(active)}
          {archived.length > 0 && (
            <section className={active.length ? 'mt-10' : ''}>
              <ArchivedHeading />
              {collection(archived)}
            </section>
          )}
        </>
      ) : (
        <Empty className='border border-dashed py-16'>
          <EmptyHeader>
            <EmptyMedia variant='icon'>
              <HugeiconsIcon icon={Shapes01Icon} />
            </EmptyMedia>
            <EmptyTitle>无匹配的设计系统</EmptyTitle>
            <EmptyDescription>请尝试其他搜索。</EmptyDescription>
          </EmptyHeader>
          <Link to={'/systems' as never} search={{} as never} className='text-sm hover:underline'>
            查看所有设计系统
          </Link>
        </Empty>
      )}
    </main>
  );
}
