import type { ModuleSpec } from '#studio/module';

export default {
  lib: false,
  id: 'diagrams',
  label: '图表',
  version: '0.1.0',
  requires: '0.1.0',
  description: 'Mermaid 源文件会与原型视图和文档一同作为图表打开。',
  optional: true,
  settings: { group: 'prototyping', order: 3 },
  instructions: [{ path: 'skills/create-diagram/', when: 'asks for a standalone diagram inside a prototype' }],
} satisfies ModuleSpec;
