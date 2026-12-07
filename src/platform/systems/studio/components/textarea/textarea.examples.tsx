import { Textarea } from '@/platform/systems/studio/components/textarea';

export const Default = () => <Textarea placeholder='其功能及适用场景。' rows={3} className='w-xs' />;

export const Disabled = () => <Textarea placeholder='Disabled' disabled rows={3} className='w-xs' />;

export const Invalid = () => <Textarea defaultValue='Too long…' aria-invalid rows={3} className='w-xs' />;
