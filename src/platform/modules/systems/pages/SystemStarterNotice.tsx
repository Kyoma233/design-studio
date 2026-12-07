import { InformationCircleIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Alert, AlertTitle, AlertDescription } from '@/platform/systems/studio/components/alert';

export default function SystemStarterNotice({ label }: { label: string }) {
  return (
    <Alert variant='info' role='note' aria-labelledby='system-example' className='mb-6'>
      <HugeiconsIcon icon={InformationCircleIcon} aria-hidden='true' />
      <AlertTitle id='system-example'>{label} is an example system</AlertTitle>
      <AlertDescription>用它来探索工作室。从“系统”页面创建你自己的系统，或让智能体定制此示例。</AlertDescription>
    </Alert>
  );
}
