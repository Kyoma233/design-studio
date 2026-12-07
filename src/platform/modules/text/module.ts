import type { ModuleSpec } from '#studio/module';

// The text file type: the system content's fallback, any other text file opens read-only (src/platform/context/file-types.md).
export default {
  optional: false,
  settings: { group: 'systems', order: 1 },
  lib: false,
  id: 'text',
  label: '文本文件',
  version: '0.1.0',
  requires: '0.1.0',
  description: 'SystemContent 中的任何其他文本文件都会以只读预览的方式打开，并显示其文本内容。',
} satisfies ModuleSpec;
