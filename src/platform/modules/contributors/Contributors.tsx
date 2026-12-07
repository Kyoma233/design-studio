import { Link } from '@tanstack/react-router';
import { Button } from '@/platform/systems/studio/components/button';
import { Checkbox } from '@/platform/systems/studio/components/checkbox';
import { Alert, AlertTitle, AlertDescription } from '@/platform/systems/studio/components/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/platform/systems/studio/components/dialog';
import { adminProblems } from '#studio/module';
import { useStudioSettings } from '#studio/ui';

const fields = ['admins', 'systemMaintainers'] as const;

export default function Contributors() {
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
  } = useStudioSettings(fields, '权限已保存');
  return (
    <main className='mx-auto w-full max-w-3xl shrink-0 space-y-6 px-4 py-8 sm:px-8 sm:py-10'>
      <header className='space-y-2'>
        <h1 className='text-2xl font-semibold tracking-tight'>协作者</h1>
        <p className='text-sm text-muted-foreground'>查看贡献者，并分配管理工作室或特定系统的权限。</p>
      </header>
      {error && (
        <Alert variant='destructive' className='space-y-3 p-4'>
          <p className='whitespace-pre-line'>{error}</p>
          <Button
            variant='outline'
            onClick={() => {
              if (!dirty || window.confirm('要放弃未保存的权限并重新加载吗？')) void load();
            }}
          >
            重新加载权限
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
                ? '你可以查看权限。管理员可以更改这些权限。'
                : '在编辑权限前，请让你的智能体注册你的协作者身份。'}
            </Alert>
          )}
          <Alert role='note' className='p-4'>
            <AlertTitle>权限通过 Git 共享</AlertTitle>
            <AlertDescription>更改会保存到你的本地仓库。通过团队的 Git 工作流程共享这些更改。</AlertDescription>
          </Alert>
          <form
            className='space-y-6'
            onSubmit={event => {
              event.preventDefault();
              void save();
            }}
          >
            <section aria-label='协作者分配'>
              <ul className='divide-y divide-border'>
                {snapshot.contributors.map(person => {
                  const admin = draft.admins?.includes(person.key) ?? false;
                  return (
                    <li
                      key={person.key}
                      className='flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0'
                    >
                      <div>
                        <Link
                          to={'/prototypes' as never}
                          search={{ q: person.key } as never}
                          className='text-sm font-medium hover:underline'
                        >
                          {person.name}
                        </Link>
                        {person.key === snapshot.actor && (
                          <span className='ml-2 text-xs text-muted-foreground'>你</span>
                        )}
                        <p className='mt-1 text-xs text-muted-foreground'>
                          {person.key}
                          {person.github && ` · @${person.github}`}
                        </p>
                      </div>
                      <div className='flex flex-wrap items-center gap-3'>
                        {
                          <label className='flex items-center gap-2 text-sm'>
                            <Checkbox
                              checked={admin}
                              disabled={disabled}
                              onCheckedChange={checked =>
                                update({
                                  admins: checked
                                    ? [...(draft.admins ?? []), person.key]
                                    : (draft.admins ?? []).filter(key => key !== person.key),
                                })
                              }
                            />
                            管理员
                          </label>
                        }
                        {admin ? (
                          <span className='text-sm text-muted-foreground'>完整工作室访问权限</span>
                        ) : (
                          snapshot.systems
                            .filter(
                              system => system.status === 'active' && Object.hasOwn(draft.systemMaintainers, system.id),
                            )
                            .map(system => (
                              <label key={system.id} className='flex items-center gap-2 text-sm'>
                                <Checkbox
                                  disabled={disabled}
                                  checked={draft.systemMaintainers[system.id].includes(person.key)}
                                  onCheckedChange={checked =>
                                    update({
                                      systemMaintainers: {
                                        ...draft.systemMaintainers,
                                        [system.id]: checked
                                          ? [...draft.systemMaintainers[system.id], person.key]
                                          : draft.systemMaintainers[system.id].filter(key => key !== person.key),
                                      },
                                    })
                                  }
                                />
                                {system.label} system
                              </label>
                            ))
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className='mt-6 border-t border-border pt-5'>
                <h2 className='text-sm font-medium'>访问级别</h2>
                <dl className='mt-3 space-y-3 text-sm'>
                  <div>
                    <dt className='font-medium'>协作者</dt>
                    <dd className='mt-1 text-muted-foreground'>管理自己的原型。可以使用任何活动原型系统。</dd>
                  </div>
                  <div>
                    <dt className='font-medium'>设计系统维护者</dt>
                    <dd className='mt-1 text-muted-foreground'>
                      协作者访问权限，以及编辑每个已分配活动系统中的组件、样式、资源、上下文和技能。
                    </dd>
                  </div>
                  <div>
                    <dt className='font-medium'>管理员</dt>
                    <dd className='mt-1 text-muted-foreground'>管理整个工作室、所有系统和原型，以及协作者权限。</dd>
                  </div>
                </dl>
                <p className='mt-4 text-sm text-muted-foreground'>仓库访问权限需通过你的 Git 提供商单独管理。</p>
              </div>
            </section>

            {editable && (
              <div className='space-y-3'>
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
                    {restarting ? '正在重启工作室' : dirty ? '未保存的更改。保存后将重启工作室。' : '权限已是最新。'}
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
            <DialogDescription>你有未保存的权限设置。离开后这些设置将会丢失。</DialogDescription>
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
