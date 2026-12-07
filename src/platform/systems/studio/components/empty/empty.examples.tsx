import { Layers01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Button } from '@/platform/systems/studio/components/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/platform/systems/studio/components/empty';

// Each export named with a capital is one example on the component's page, shown live with its code.
export const Default = () => (
  <Empty>
    <EmptyHeader>
      <EmptyMedia variant='icon'>
        <HugeiconsIcon icon={Layers01Icon} />
      </EmptyMedia>
      <EmptyTitle>暂无原型</EmptyTitle>
      <EmptyDescription>你的团队创建的原型将显示在此处。</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button size='sm'>新原型</Button>
    </EmptyContent>
  </Empty>
);
