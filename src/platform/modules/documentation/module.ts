import type { ModuleSpec } from '#studio/module';

// Documentation: Manual chapters about Design Studio (/documentation/manual), pages in src/platform/modules/documentation/pages/.
export default {
  lib: false,
  id: 'documentation',
  label: '手册',
  version: '0.1.0',
  requires: '0.1.0',
  description: '手册：与共享的上下文和技能浏览器并列的人工撰写手册。',
  optional: true,
  settings: { group: 'team', order: 1 },
  instructions: [{ path: 'skills/write-manual/', when: 'asks to add or change the human Manual' }],
  section: { key: 'documentation', folder: 'src/platform/modules/documentation/pages' },
} satisfies ModuleSpec;
