import { ArrowUpRight01Icon, HelpCircleIcon, Copy01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useEffect, useState } from 'react';
import { Button, buttonVariants } from '@/platform/systems/studio/components/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/platform/systems/studio/components/tabs';
import { Textarea } from '@/platform/systems/studio/components/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/platform/systems/studio/components/tooltip';
import presetHelpImage from '../assets/shadcn-preset-help.png';
import { Input } from '@/platform/systems/studio/components/input';
import { curationPrompt } from '../curation';

type Props = { system: string; label: string };

export default function SystemSetup({ system, label }: Props) {
  const [path, setPath] = useState<'shadcn' | 'import'>('shadcn');
  const [preset, setPreset] = useState('');
  const [designMd, setDesignMd] = useState('');
  const [materials, setMaterials] = useState({ shadcn: '', import: '' });
  const [components, setComponents] = useState({ shadcn: '', import: '' });
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const prompt = curationPrompt({
    system,
    label,
    path,
    preset,
    designMd,
    materials: materials[path],
    components: components[path],
  });
  useEffect(() => {
    setCopied(false);
    setError('');
  }, [prompt]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setError('');
    } catch {
      setError('无法复制。请选中下方的提示词，粘贴到你的智能体对话中。');
    }
  }
  const block = 'min-w-0 rounded-xl border border-border/50 bg-muted/40 p-6';
  const heading = 'mb-4 text-lg font-semibold tracking-tight';
  return (
    <div className='mb-6 grid gap-4'>
      <Tabs value={path} onValueChange={value => setPath(value as typeof path)} className='gap-4'>
        <section className={block} aria-labelledby='system-starting-point'>
          <h2 id='system-starting-point' className={heading}>
            1. 选择你的系统基础
          </h2>
          <TabsList aria-label='设计系统起始模板' className='max-w-full overflow-x-auto'>
            <TabsTrigger value='shadcn'>从 shadcn 挑选</TabsTrigger>
            <TabsTrigger value='import'>自带</TabsTrigger>
          </TabsList>
        </section>
        <section className={block} aria-labelledby='system-choices'>
          <h2 id='system-choices' className={heading}>
            2. 添加你的设置详情
          </h2>
          {(['shadcn', 'import'] as const).map(id => (
            <TabsContent key={id} value={id} className='space-y-4'>
              {id === 'shadcn' ? (
                <>
                  <p className='text-sm leading-6 text-muted-foreground'>
                    从 shadcn 的构建器、一个 DESIGN.md 文件或两者中引入一个预设。
                  </p>
                  <a
                    href='https://ui.shadcn.com/create'
                    target='_blank'
                    rel='noreferrer'
                    className={buttonVariants({ variant: 'default', size: 'sm' })}
                  >
                    打开 shadcn 构建器
                    <HugeiconsIcon icon={ArrowUpRight01Icon} className='size-3' aria-hidden />
                  </a>
                  <div>
                    <div className='mb-2 flex items-center gap-2'>
                      <label htmlFor='curation-preset' className='text-sm font-medium'>
                        在此处粘贴你的预设
                      </label>
                      <Tooltip>
                        <TooltipTrigger
                          render={<Button variant='ghost' size='icon-sm' aria-label='在哪里找到你的 shadcn 预设' />}
                        >
                          <HugeiconsIcon icon={HelpCircleIcon} className='size-4' aria-hidden />
                        </TooltipTrigger>
                        <TooltipContent side='top' className='block max-w-64 p-3'>
                          <p className='mb-3 leading-5'>
                            在 shadcn 侧边栏底部找到 <strong>--preset</strong> 对应的代码，粘贴到这里。
                          </p>
                          <img
                            src={presetHelpImage}
                            width={192}
                            height={194}
                            alt='shadcn 构建器侧边栏底部，显示“打开预设”和“随机”上方的 --preset b0 控件。'
                            className='mx-auto rounded-md'
                          />
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Input
                      id='curation-preset'
                      value={preset}
                      placeholder='预设代码或构建器链接'
                      onChange={event => setPreset(event.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor='curation-design-md' className='mb-2 block text-sm font-medium'>
                      DESIGN.md <span className='font-normal text-muted-foreground'>(optional)</span>
                    </label>
                    <Input
                      id='curation-design-md'
                      value={designMd}
                      placeholder='粘贴你的 DESIGN.md 的链接或完整路径'
                      onChange={event => setDesignMd(event.target.value)}
                    />
                  </div>
                </>
              ) : (
                <p className='text-sm leading-6 text-muted-foreground'>
                  你的智能体将检查代码，并推荐首先导入哪些内容、哪些需要调整以及缺少哪些内容。
                </p>
              )}
              <div>
                <label htmlFor={'curation-materials-' + id} className='mb-2 block text-sm font-medium'>
                  {id === 'import' ? 'React 项目或组件库' : '你想构建什么？'}{' '}
                  <span className='font-normal text-muted-foreground'>(optional)</span>
                </label>
                <Textarea
                  id={'curation-materials-' + id}
                  value={materials[id]}
                  rows={3}
                  placeholder={
                    id === 'import'
                      ? '粘贴仓库 URL 或其文件夹的完整路径'
                      : 'For example: A dashboard for tracking customer support requests'
                  }
                  onChange={event => setMaterials(previous => ({ ...previous, [id]: event.target.value }))}
                />
                <p className='mt-2 text-xs text-muted-foreground'>
                  {id === 'import'
                    ? '留空此项，你的智能体将在聊天中询问来源。'
                    : '你的智能体使用此内容来选择初始组件。'}
                </p>
              </div>
              {id !== 'import' && (
                <div>
                  <label htmlFor={'curation-components-' + id} className='mb-2 block text-sm font-medium'>
                    Any components you already know you want?{' '}
                    <span className='font-normal text-muted-foreground'>(optional)</span>
                  </label>
                  <Textarea
                    rows={3}
                    id={'curation-components-' + id}
                    value={components[id]}
                    placeholder='例如：按钮、数据表和日期选择器'
                    onChange={event => setComponents(previous => ({ ...previous, [id]: event.target.value }))}
                  />
                </div>
              )}
            </TabsContent>
          ))}
        </section>
      </Tabs>
      <section className={block} aria-labelledby='system-prompt'>
        <h2 id='system-prompt' className={heading}>
          3. 复制并发送你的提示
        </h2>
        <p className='mb-4 text-sm leading-6 text-muted-foreground'>
          将此内容粘贴到智能体的聊天框中并发送。智能体会请求所需的任何文件。
        </p>
        <p className='select-text whitespace-pre-wrap rounded-lg border border-border bg-background p-4 text-sm leading-6'>
          {prompt}
        </p>
        <Button className='mt-4' onClick={() => void copy()}>
          <HugeiconsIcon icon={Copy01Icon} className='size-4' aria-hidden />
          {copied ? '提示词已复制' : '复制提示词'}
        </Button>
        <p role='status' className='mt-2 text-xs text-muted-foreground'>
          {error || (copied ? '将其粘贴到智能体的聊天框中并发送以继续。' : '')}
        </p>
      </section>
    </div>
  );
}
