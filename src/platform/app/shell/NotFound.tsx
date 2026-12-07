import { Link } from '@tanstack/react-router';

// Unknown URLs, prototypes, and views.
export function NotFound() {
  return (
    <div className='space-y-2 p-8'>
      <p className='text-sm font-medium text-foreground'>页面未找到</p>
      <p className='text-sm text-muted-foreground'>
        此地址没有内容。{' '}
        <Link to='/' className='text-primary hover:underline'>
          查看全部原型
        </Link>
      </p>
      {/* Archived work isn't on the deployed site (src/platform/core/archive.ts), and nothing there says which address it was. */}
      {!import.meta.env.DEV && (
        <p className='text-sm text-muted-foreground'>
          如果它已被归档，则不会出现在已部署的网站上。在本地运行沙箱即可打开它。
        </p>
      )}
    </div>
  );
}
