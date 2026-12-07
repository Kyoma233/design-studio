import { type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/platform/systems/studio/components/button';
import { Input } from '@/platform/systems/studio/components/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/platform/systems/studio/components/select';
import { Switch } from '@/platform/systems/studio/components/switch';
import { Label } from '@/platform/systems/studio/components/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/platform/systems/studio/components/dialog';
import { Badge } from '@/platform/systems/studio/components/badge';
import { Alert, AlertTitle, AlertDescription } from '@/platform/systems/studio/components/alert';
import { Card, CardHeader, CardContent, CardDescription } from '@/platform/systems/studio/components/card';
import { ASSET_LIMIT_KB, adminProblems, type StudioConfig } from '@/platform/core/config';
import { useStudioSettings } from '@/platform/app/settings/useStudioSettings';

// Presentation groups do not change ownership or availability. A module names its group and place in module.ts
// (`settings`); modules without one are listed under Other modules.
const moduleGroups = [
  { id: 'prototyping', title: '原型工具' },
  { id: 'systems', title: '设计系统资源' },
  { id: 'team', title: '工作室与团队' },
  { id: 'extensions', title: '其他模块' },
];

const fields = ['name', 'tagline', 'usage', 'defaultSystem', 'assetLimitKB', 'modules', 'admins'] as const;
function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <Card className='border border-border/50 bg-muted/40 ring-0 [--card-spacing:var(--spacing-6)]'>
        <CardHeader>
          <h2 id={`${id}-title`} className='text-lg font-semibold'>
            {title}
          </h2>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </section>
  );
}

export default function Settings() {
  const {
    snapshot,
    draft,
    error,
    saving,
    restarting,
    conflict,
    dirty,
    blocker,
    editable,
    disabled,
    update,
    save,
    load,
    discard,
  } = useStudioSettings(fields);
  return (
    <main className='mx-auto w-full max-w-3xl shrink-0 space-y-6 px-4 py-8 sm:px-8 sm:py-10'>
      <header className='space-y-2'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h1 className='text-2xl font-semibold tracking-tight'>工作室设置</h1>
          {snapshot && (
            <Badge variant='secondary'>
              {snapshot.role === 'admin' ? '管理员' : snapshot.role === 'contributor' ? '协作者' : '未注册'}
            </Badge>
          )}
        </div>
        <p className='text-sm text-muted-foreground'>配置你的工作室并选择其功能。</p>
      </header>
      {error && (
        <Alert variant='destructive' className='space-y-3 p-4'>
          <p className='whitespace-pre-line'>{error}</p>
          <Button
            variant='outline'
            onClick={() => {
              if (!dirty || window.confirm('要放弃未保存的设置并重新加载吗？')) void load();
            }}
          >
            重新加载设置
          </Button>
        </Alert>
      )}
      {!snapshot || !draft ? (
        !error && (
          <p role='status' className='text-sm text-muted-foreground'>
            正在加载设置
          </p>
        )
      ) : (
        <>
          {!editable && (
            <Alert role='note' className='p-4'>
              {snapshot.role
                ? '你可以查看这些设置。管理员可以更改这些设置。'
                : '在编辑设置前，请让你的智能体注册你的协作者身份。'}
            </Alert>
          )}
          <form
            className='space-y-6'
            onSubmit={event => {
              event.preventDefault();
              void save();
            }}
          >
            {snapshot.config.usage === 'team' && snapshot.config.modules.contributors && (
              <Alert className='p-4'>
                <AlertTitle>Contributors &amp; Permissions</AlertTitle>
                <AlertDescription>
                  Manage your team’s studio and system assignments on the{' '}
                  <Link to={'/contributors' as never} className='underline underline-offset-4'>
                    协作者页面
                  </Link>
                  .
                </AlertDescription>
              </Alert>
            )}
            <Section id='general' title='常规' description='你工作室的共享标识和默认设置。'>
              <fieldset disabled={disabled} className='grid gap-5'>
                <div className='space-y-2'>
                  <Label htmlFor='studio-name'>工作室名称</Label>
                  <Input
                    id='studio-name'
                    value={draft.name}
                    required
                    onChange={event => update({ name: event.target.value })}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='studio-tagline'>标语</Label>
                  <Input
                    id='studio-tagline'
                    aria-describedby='tagline-description'
                    value={draft.tagline ?? ''}
                    maxLength={140}
                    onChange={event => update({ tagline: event.target.value })}
                  />
                  <p id='tagline-description' className='text-xs text-muted-foreground'>
                    可选的已发布主页简介。最多 140 个字符。
                  </p>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='studio-use'>工作室用途</Label>
                  <Select
                    items={[
                      { value: 'personal', label: '个人' },
                      { value: 'team', label: '团队' },
                    ]}
                    value={draft.usage}
                    disabled={disabled}
                    onValueChange={value => {
                      if (value)
                        update({
                          usage: value as StudioConfig['usage'],
                          ...(value === 'team'
                            ? {
                                modules: { ...draft.modules, contributors: true },
                                admins: draft.admins?.length ? draft.admins : snapshot.actor ? [snapshot.actor] : [],
                              }
                            : {}),
                        });
                    }}
                  >
                    <SelectTrigger id='studio-use' aria-describedby='usage-description' className='w-full'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='personal'>个人</SelectItem>
                      <SelectItem
                        value='team'
                        disabled={!snapshot.modules.some(module => module.id === 'contributors')}
                      >
                        团队
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p id='usage-description' className='text-xs text-muted-foreground'>
                    {draft.usage === 'personal'
                      ? '你对工作室拥有完整访问权限。'
                      : '协作者在其分配的范围内工作。管理员管理工作室。'}
                  </p>
                  {draft.usage === 'team' && snapshot.config.usage === 'personal' && (
                    <p className='text-xs text-muted-foreground'>
                      {snapshot.config.admins?.length ? '你现有的管理员保持不变。' : '你将成为首位管理员。'}
                    </p>
                  )}
                  {!snapshot.modules.some(module => module.id === 'contributors') && (
                    <p className='text-xs text-muted-foreground'>
                      Ask your agent to install Contributors &amp; Permissions before switching to team use.
                    </p>
                  )}
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='default-system'>默认设计系统</Label>
                  <Select
                    items={snapshot.systems
                      .filter(system => system.status === 'active')
                      .map(system => ({ value: system.id, label: system.label }))}
                    value={draft.defaultSystem}
                    disabled={disabled}
                    onValueChange={value => {
                      if (value) update({ defaultSystem: value });
                    }}
                  >
                    <SelectTrigger id='default-system' aria-describedby='system-description' className='w-full'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {snapshot.systems
                        .filter(system => system.status === 'active')
                        .map(system => (
                          <SelectItem key={system.id} value={system.id}>
                            {system.label}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <p id='system-description' className='text-xs text-muted-foreground'>
                    当你更改此默认设置时，现有原型会保留其当前系统。
                  </p>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='asset-limit'>单个文件大小上限（KB）</Label>
                  <Input
                    id='asset-limit'
                    type='number'
                    min={1}
                    required
                    inputMode='numeric'
                    aria-describedby='asset-limit-description'
                    value={Number.isFinite(draft.assetLimitKB) ? draft.assetLimitKB : ''}
                    onChange={event => update({ assetLimitKB: event.target.valueAsNumber })}
                  />
                  <p id='asset-limit-description' className='text-xs text-muted-foreground'>
                    提交与 CI 会阻止过大的文件，它们会拖慢每一次克隆。新工作室默认从 {ASSET_LIMIT_KB} KB
                    起步。视频等大文件请参阅{' '}
                    <Link
                      to={'/documentation/context/platform.core/context/assets#large-files' as never}
                      className='underline underline-offset-4'
                    >
                      大文件
                    </Link>
                    .
                  </p>
                </div>
              </fieldset>
            </Section>
            <Section id='modules' title='模块' description='开启或关闭可选功能。禁用模块会保留其文件和内容。'>
              <div className='space-y-10'>
                {moduleGroups.map(group => {
                  const modules =
                    group.id === 'extensions'
                      ? snapshot.modules.filter(
                          module => !moduleGroups.some(other => other.id === module.settings?.group),
                        )
                      : snapshot.modules
                          .filter(module => module.settings?.group === group.id)
                          .sort((a, b) => a.settings!.order - b.settings!.order);
                  if (!modules.length) return null;
                  return (
                    <section key={group.id} aria-labelledby={`modules-${group.id}-title`}>
                      <h3 id={`modules-${group.id}-title`} className='mb-3 text-xs font-medium text-muted-foreground'>
                        {group.title}
                      </h3>
                      <div className='divide-y divide-border'>
                        {modules.map(module => (
                          <div
                            key={module.id}
                            className='flex items-center justify-between gap-5 py-4 first:pt-0 last:pb-0'
                          >
                            <div className='min-w-0'>
                              <div className='flex flex-wrap items-center gap-2'>
                                <Label htmlFor={`module-${module.id}`} className='font-medium'>
                                  {module.label}
                                </Label>
                                {(!module.optional || (module.id === 'contributors' && draft.usage === 'team')) && (
                                  <Badge variant='secondary' className='text-xs font-normal'>
                                    {module.id === 'contributors' && draft.usage === 'team' ? '团队模式必填' : '必填'}
                                  </Badge>
                                )}
                              </div>
                              <p
                                id={`module-${module.id}-description`}
                                className='mt-1 text-xs leading-relaxed text-muted-foreground'
                              >
                                {module.description}
                              </p>
                              {!module.compatible && <p className='mt-1 text-sm text-destructive'>与此平台不兼容</p>}
                            </div>
                            <Switch
                              id={`module-${module.id}`}
                              aria-describedby={`module-${module.id}-description`}
                              checked={draft.modules[module.id]}
                              disabled={
                                disabled ||
                                !module.optional ||
                                (module.id === 'contributors' && draft.usage === 'team') ||
                                (!module.compatible && !draft.modules[module.id])
                              }
                              onCheckedChange={checked =>
                                update({ modules: { ...draft.modules, [module.id]: checked } })
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </Section>

            {editable && (
              <div className='space-y-3'>
                <p className='text-xs text-muted-foreground'>
                  Changes save locally.{draft.usage === 'team' && ' 通过 Git 与团队共享。'}
                </p>
                {adminProblems(
                  draft,
                  snapshot.contributors.map(person => person.key),
                ).length > 0 && (
                  <p role='alert' className='text-sm text-destructive'>
                    团队使用至少需要一名已注册的管理员。
                  </p>
                )}
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <p role='status' className='text-sm text-muted-foreground'>
                    {restarting
                      ? '正在重启工作室'
                      : dirty
                        ? '未保存的更改。保存后将重启工作室。'
                        : '你的设置已是最新。'}
                  </p>
                  <div className='flex gap-2'>
                    <Button
                      type='button'
                      variant='outline'
                      disabled={!dirty || disabled}
                      onClick={() => {
                        discard();
                      }}
                    >
                      放弃
                    </Button>
                    <Button
                      type='submit'
                      disabled={
                        !dirty ||
                        disabled ||
                        conflict ||
                        !draft.name.trim() ||
                        adminProblems(
                          draft,
                          snapshot.contributors.map(person => person.key),
                        ).length > 0
                      }
                    >
                      {saving ? 'Saving' : '保存更改'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </form>
        </>
      )}
      <Dialog
        open={blocker.status === 'blocked'}
        onOpenChange={open => {
          if (!open && blocker.status === 'blocked') blocker.reset();
        }}
      >
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>要放弃你的更改吗？</DialogTitle>
            <DialogDescription>你有未保存的设置。离开后这些设置将会丢失。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => blocker.reset?.()}>
              继续编辑
            </Button>
            <Button onClick={() => blocker.proceed?.()}>放弃并退出</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
