import { ClientError } from '../client-error.ts';
export class SourceChanged extends ClientError {
  constructor(message = '此源文件在磁盘中已更改。保存前请重新读取。') {
    super('source_changed', message, 409);
    this.name = 'SourceChanged';
  }
}

// Each caller supplies file access and permissions; the editor owns the interaction.
export type SourceAccess = {
  path: string;
  editable: boolean;
  read: () => Promise<{ content: string; version: string }>;
  write: (content: string, base: string) => Promise<{ version: string; warnings?: string[] }>;
};
