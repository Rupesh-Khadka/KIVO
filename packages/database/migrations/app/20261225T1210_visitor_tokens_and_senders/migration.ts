#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/de6f47c47663e0ab15158668f3eb1bb62cd0abd744d2997677e90f3e1c555c47/contract';
import endContract from '../../snapshots/de6f47c47663e0ab15158668f3eb1bb62cd0abd744d2997677e90f3e1c555c47/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e4fd7db3c1895b50b968aa8ab792b7f58c017a54f214d56e3fa3ec4a9008bf02/contract';
import startContract from '../../snapshots/e4fd7db3c1895b50b968aa8ab792b7f58c017a54f214d56e3fa3ec4a9008bf02/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'messages',
        column: col('sender_image', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'messages',
        column: col('sender_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'visitors',
        column: col('token_hash', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'workspaces',
        column: col('widget_installed_at', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
