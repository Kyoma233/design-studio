import { useState } from 'react';
import { DialogDescription } from '@/platform/systems/studio/components/dialog';
import { Button } from '@/platform/systems/studio/components/button';
import { CONFIG } from '#studio/data';
import { ArtifactSketch, SystemSketch, StorySketch, ScopeDiagram } from './Illustrations';

const systemParts = [
  {
    title: '主题与组件',
    kind: 'toolkit',
    description: '从一个可用的系统开始，或让你的智能体引入你团队的组件和主题。',
  },
  {
    title: '上下文',
    kind: 'context',
    description: '向你的智能体提供产品知识和设计原则，使其决策更符合你的受众。',
  },
  { title: '技能', kind: 'skills', description: '技能可指导你的智能体执行可重复任务。' },
];
const artifacts = [
  {
    module: 'diagrams',
    title: '图表',
    kind: 'diagrams',
    description: '使用你的智能体规划流程或决策路径。',
  },
  {
    module: 'view',
    title: '低保真线框图',
    kind: 'lofi',
    description: '通过一个简单的线框图探索布局和导航。',
  },
  {
    module: 'view',
    title: '高保真原型',
    kind: 'view',
    description: '请尝试这些交互，然后用你的智能体对其进行优化。',
  },
  {
    module: 'canvas',
    title: '画布',
    kind: 'canvas',
    description: '排列屏幕、流程和笔记，将你的想法连接起来。',
  },
].filter(type => CONFIG.modules[type.module] === true);
const collaboration = [
  {
    title: '分享源代码',
    kind: 'source',
    description: '分享仓库，以便团队成员及其智能体可以调整代码，并基于其上下文继续工作。',
  },
  ...(CONFIG.modules.contributors
    ? [
        {
          title: '协作者权限',
          kind: 'permissions',
          description: '在团队模式下，每位协作者的智能体默认仅处理其专属的原型。管理员可授予更广泛的编辑权限。',
        },
      ]
    : []),
];

type Choice = { title: string; kind: string; description: string };
function ConceptPreview({
  choices,
  label,
  id,
  system = false,
}: {
  choices: Choice[];
  label: string;
  id: string;
  system?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const choice = choices[index];
  if (!choice) return null;
  return (
    <div className='space-y-4'>
      <div role='group' aria-label={label} className='flex flex-wrap gap-2'>
        {choices.map((item, i) => (
          <Button
            key={item.title}
            variant={index === i ? 'secondary' : 'ghost'}
            size='sm'
            aria-pressed={index === i}
            aria-controls={id}
            onClick={() => setIndex(i)}
          >
            {item.title}
          </Button>
        ))}
      </div>
      <div id={id} className='space-y-3 rounded-xl border bg-muted/30 p-4' aria-live='polite' aria-atomic='true'>
        {system ? (
          <SystemSketch selected={index} />
        ) : choice.kind === 'permissions' ? (
          <ScopeDiagram />
        ) : ['source', 'lofi'].includes(choice.kind) ? (
          <StorySketch kind={choice.kind} />
        ) : (
          <ArtifactSketch kind={choice.kind} />
        )}
        <DialogDescription className='text-base leading-relaxed'>{choice.description}</DialogDescription>
      </div>
    </div>
  );
}
export const SystemPreview = () => (
  <ConceptPreview choices={systemParts} label='探索系统的组成部分' id='onboarding-system-preview' system />
);
export const ArtifactPreview = () => (
  <ConceptPreview choices={artifacts} label='浏览原型中的制品' id='onboarding-artifact-preview' />
);

export const CollaborationPreview = () => (
  <ConceptPreview choices={collaboration} label='探索协同构建的方式' id='onboarding-collaboration-preview' />
);
