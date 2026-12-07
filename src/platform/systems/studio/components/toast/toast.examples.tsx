import { Button } from '@/platform/systems/studio/components/button';
import { toast } from '@/platform/systems/studio/components/toast';

export const Message = () => (
  <Button variant='outline' onClick={() => toast.add({ title: '链接已复制' })}>
    Message
  </Button>
);

export const Failure = () => (
  <Button
    variant='outline'
    onClick={() => toast.add({ type: 'error', title: 'Something named “main.tsx” already exists here.' })}
  >
    Error
  </Button>
);
