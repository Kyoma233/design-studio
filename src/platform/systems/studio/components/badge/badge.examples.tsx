import { Badge } from '@/platform/systems/studio/components/badge';
export const Roles = () => (
  <div className='flex gap-2'>
    <Badge variant='secondary'>管理员</Badge>
    <Badge variant='outline'>协作者</Badge>
  </div>
);
