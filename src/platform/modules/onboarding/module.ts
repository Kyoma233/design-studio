import type { ModuleSpec } from '#studio/module';

export default {
  id: 'onboarding',
  label: '欢迎',
  version: '0.1.0',
  requires: '0.1.0',
  description: '首次运行欢迎界面，帮助用户探索其工作室并开始制作第一个原型。',
  optional: true,
  settings: { group: 'team', order: 0 },
  lib: false,
  preferences: {
    defaults: { welcomeDismissed: false },
    fields: { welcomeDismissed: 'boolean' },
  },
  instructions: [
    {
      path: 'skills/use-onboarding/',
      when: 'asks for a first tour of the studio or help getting started after installation',
    },
  ],
} satisfies ModuleSpec;
