import type { ModuleSpec } from '#studio/module';

// The view file type: a .tsx or .jsx file is a React page in a prototype (src/platform/context/file-types.md).
export default {
  optional: false,
  settings: { group: 'prototyping', order: 1 },
  lib: true,
  id: 'view',
  label: '视图',
  version: '0.1.0',
  requires: '0.1.0',
  description: '原型中的 .tsx 或 .jsx 文件会作为页面打开。',
} satisfies ModuleSpec;
