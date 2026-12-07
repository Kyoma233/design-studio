import type { ModuleSpec } from '#studio/module';

// The document file type: a .md file is a written page in a prototype (src/platform/context/file-types.md).
export default {
  lib: false,
  id: 'document',
  label: '文档',
  version: '0.1.0',
  requires: '0.1.0',
  description: '原型中的 .md 文件会作为书面页面打开。',
  optional: true,
  settings: { group: 'prototyping', order: 4 },
  instructions: [{ path: 'skills/write-document/', when: 'asks for a document inside a prototype' }],
} satisfies ModuleSpec;
