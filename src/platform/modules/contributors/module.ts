import type { ModuleSpec } from '#studio/module';

export default {
  id: 'contributors',
  label: '协作者与权限',
  version: '0.1.0',
  requires: '0.1.0',
  description: '管理团队协作者、管理员访问权限和系统维护权限。',
  optional: true,
  settings: { group: 'team', order: 2 },
  lib: false,
  section: { key: 'contributors' },
  instructions: [
    {
      path: 'skills/use-contributors/',
      when: 'asks to assign or review team Admins, system maintainers, or contributor permissions',
    },
  ],
} satisfies ModuleSpec;
