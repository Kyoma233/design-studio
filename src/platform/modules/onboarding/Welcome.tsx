import { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { Button } from '@/platform/systems/studio/components/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/platform/systems/studio/components/dialog';
import { APP_NAME, CONFIG } from '#studio/data';
import { useManifest } from '@/platform/app/data/useManifest';
import { useMe, useMyName } from '@/platform/app/data/files';
import { claimIntroduction, complete, progressKey, recordIntroduction } from './progress';
import { toast } from '#studio/components';
import { ArtifactPreview, CollaborationPreview, SystemPreview } from './ConceptPreview';
import { AgentSketch, StorySketch } from './Illustrations';

const steps = [
  { id: 'welcome', title: `Welcome to ${APP_NAME}` },
  ...(CONFIG.modules.systems ? [{ id: 'systems', title: '打造你的专属风格' }] : []),
  { id: 'brief', title: '从设计简报开始' },
  ...(['view', 'diagrams', 'canvas'].some(module => CONFIG.modules[module])
    ? [{ id: 'artifacts', title: '为你的创意赋予形态' }]
    : []),
  { id: 'publish', title: '发布你的原型' },
  { id: 'share', title: '分享以获取反馈' },
  { id: 'collaborate', title: '共同构建' },
  { id: 'modules', title: '需要时再进行扩展' },
  { id: 'next', title: '开始探索' },
];
const stories = {
  brief: {
    kind: CONFIG.modules.document ? 'brief' : 'brief-chat',
    description: CONFIG.modules.document
      ? '与你的智能体一起，将你的需求说明保存为原型中的 Markdown 文档。它会成为项目工作的持久化上下文。'
      : '将问题、目标对象以及你想了解的内容告知你的智能体。',
  },
  publish: {
    kind: 'publish',
    description:
      '轻松将 Design Studio 发布到 ChatGPT Sites、Vercel、Netlify、GitHub Pages 或任何可托管静态网站的服务器。',
  },
  share: {
    kind: 'share',
    description: '分享你网站的链接。团队成员可以在只读预览中尝试原型和浏览制品。通过你的主机保护私有工作。',
  },
  modules: {
    kind: 'modules',
    description:
      'Design Studio 采用模块化设计。你可以开启或关闭各项功能，也可以与你的智能体协作，改进现有模块或构建新模块。',
  },
};

export default function Welcome() {
  const manifest = useManifest();
  const me = useMe();
  // The key is null during loading; only the name distinguishes loading from an unregistered visitor.
  const identityReady = useMyName() !== undefined;
  const key = progressKey(import.meta.env.BASE_URL, me);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let active = true;
    void claimIntroduction(key, identityReady)
      .then(show => {
        if (!active) return;
        setOpen(show);
        if (show) recordIntroduction(key);
      })
      .catch(error => {
        if (active)
          toast.add({
            type: 'error',
            title: error instanceof Error ? error.message : '无法读取引导进度。',
          });
      });
    return () => {
      active = false;
    };
  }, [key, identityReady]);
  const [step, setStep] = useState(0);
  const current = steps[Math.min(step, steps.length - 1)];
  const examples = manifest.prototypes
    .filter(p => p.status !== 'archived' && p.contributorSample && ['echo-app', 'echo-website'].includes(p.id))
    .sort((a, b) => Number(b.system === 'product') - Number(a.system === 'product'));
  const story = stories[current.id as keyof typeof stories];
  const finish = () => {
    complete(key);
    setOpen(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={value => {
        if (!value) finish();
      }}
    >
      <DialogContent
        className='max-h-[calc(100dvh-2rem)] overflow-y-auto gap-6 p-6 sm:max-w-xl sm:p-8'
        showCloseButton={false}
      >
        <div
          role='progressbar'
          aria-label='介绍进度'
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={step + 1}
          aria-valuetext={current.title}
          className='flex items-center gap-2 h-2'
        >
          {steps.map((item, i) => (
            <span
              key={item.id}
              aria-hidden='true'
              className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-foreground' : i < step ? 'w-1.5 bg-foreground/40' : 'w-1.5 bg-muted-foreground/20'}`}
            />
          ))}
        </div>
        <DialogTitle className='text-2xl font-semibold leading-tight tracking-tight' aria-live='polite'>
          {current.title}
        </DialogTitle>
        <div className='min-h-64 flex flex-col justify-center'>
          {current.id === 'welcome' && (
            <div className='space-y-6'>
              <AgentSketch />
              <DialogDescription className='text-base leading-relaxed'>
                让我们一步步了解如何将工作室据为己有、塑造你的第一个原型，以及与他人分享你的工作。
              </DialogDescription>
            </div>
          )}
          {current.id === 'artifacts' && <ArtifactPreview />}
          {current.id === 'systems' && <SystemPreview />}
          {current.id === 'collaborate' && <CollaborationPreview />}
          {story && (
            <div className='space-y-6'>
              <StorySketch kind={story.kind} />
              <DialogDescription className='text-base leading-relaxed'>{story.description}</DialogDescription>
            </div>
          )}
          {current.id === 'next' && (
            <div className='space-y-6'>
              {examples.length ? <StorySketch kind='explore' exampleIds={examples.map(p => p.id)} /> : <AgentSketch />}
              <DialogDescription className='text-base leading-relaxed'>
                {examples.length
                  ? `${examples.length === 2 ? '示例：' : '示例：'} already in your studio to explore. Or ask your agent to build a prototype from your own idea.`
                  : '描述你的想法、目标用户以及你想要了解的内容。让你的智能体为你生成一个可供尝试的首个原型。'}
              </DialogDescription>
            </div>
          )}
        </div>
        <div className='flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between'>
          <Button variant='ghost' onClick={finish}>
            跳过介绍
          </Button>
          <div className='flex justify-end gap-2'>
            {step > 0 && (
              <Button variant='ghost' onClick={() => setStep(step - 1)}>
                返回
              </Button>
            )}
            <Button onClick={() => (step === steps.length - 1 ? finish() : setStep(step + 1))}>
              {step === 0 ? '带我逛逛' : step === steps.length - 1 ? '探索我的工作室' : 'Next'}
              <HugeiconsIcon icon={ArrowRight01Icon} />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
