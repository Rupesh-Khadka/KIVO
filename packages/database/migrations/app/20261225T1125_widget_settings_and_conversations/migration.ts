#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/caed70eb19116badac1a84c4ba68a4ad6251959bbc03d86ff5f6b3df0cbea74f/contract';
import startContract from '../../snapshots/caed70eb19116badac1a84c4ba68a4ad6251959bbc03d86ff5f6b3df0cbea74f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e4fd7db3c1895b50b968aa8ab792b7f58c017a54f214d56e3fa3ec4a9008bf02/contract';
import endContract from '../../snapshots/e4fd7db3c1895b50b968aa8ab792b7f58c017a54f214d56e3fa3ec4a9008bf02/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'conversation_state',
        members: ['ai', 'waiting', 'human', 'closed'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'handoff_reason',
        members: ['low_confidence', 'no_relevant_knowledge', 'visitor_requested', 'agent_off'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'message_author',
        members: ['visitor', 'agent', 'member', 'system'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'system_event',
        members: ['greeting', 'handed_off', 'taken_over', 'handed_back', 'closed'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'widget_color',
        members: ['blue', 'indigo', 'violet', 'pink', 'red', 'orange', 'green'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'widget_position',
        members: ['bottom-left', 'bottom-right'],
      }),
      this.createTable({
        schema: 'public',
        table: 'conversations',
        columns: [
          col('closed_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('handoff_reason', '"handoff_reason"', {
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'handoff_reason' } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('last_message_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('last_visitor_message_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('owner_read_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('state', '"conversation_state"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'conversation_state' } },
          }),
          col('visitor_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('workspace_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'messages',
        columns: [
          col('author', '"message_author"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'message_author' } },
          }),
          col('body', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('conversation_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('declined', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('event', '"system_event"', {
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'system_event' } },
          }),
          col('handoff_reason', '"handoff_reason"', {
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'handoff_reason' } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('member_user_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('workspace_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'visitors',
        columns: [
          col('browser', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('city', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('country', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('device', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('first_seen_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('language', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('last_seen_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('os', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('page', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('referrer', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('timezone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('visit_count', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('workspace_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'workspaces',
        column: col('agent_avatar_key', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'workspaces',
        column: col('agent_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'workspaces',
        column: col('allowed_domains', 'text[]', {
          notNull: true,
          default: lit([]),
          codecRef: { codecId: 'pg/text@1', many: true },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'workspaces',
        column: col('greeting', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'workspaces',
        column: col('widget_color', '"widget_color"', {
          notNull: true,
          default: lit('blue'),
          codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'widget_color' } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'workspaces',
        column: col('widget_position', '"widget_position"', {
          notNull: true,
          default: lit('bottom-right'),
          codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'widget_position' } },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'workspaces',
        constraint: 'workspaces_allowed_domains_elem_not_null_50f9fffb',
        expression: sql`array_position("allowed_domains", NULL) IS NULL`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'conversations',
        index: 'conversations_one_open_per_visitor_bef67027',
        columns: ['visitor_id'],
        extras: { where: sql`state <> 'closed'`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'conversations',
        index: 'conversations_visitor_id_idx_f711bdfd',
        columns: ['visitor_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'conversations',
        index: 'conversations_workspace_id_idx_90a9f461',
        columns: ['workspace_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'conversations',
        index: 'conversations_workspace_id_last_message_at_idx_3c94ce17',
        columns: ['workspace_id', { name: 'last_message_at', direction: 'desc' }],
      }),
      this.createIndex({
        schema: 'public',
        table: 'messages',
        index: 'messages_conversation_id_created_at_idx_13048a6f',
        columns: ['conversation_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'messages',
        index: 'messages_conversation_id_idx_0c3639df',
        columns: ['conversation_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'messages',
        index: 'messages_workspace_id_idx_90a9f461',
        columns: ['workspace_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'visitors',
        index: 'visitors_workspace_id_idx_90a9f461',
        columns: ['workspace_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'conversations',
        foreignKey: {
          name: 'conversations_visitor_id_fkey',
          columns: ['visitor_id'],
          references: { schema: 'public', table: 'visitors', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'conversations',
        foreignKey: {
          name: 'conversations_workspace_id_fkey',
          columns: ['workspace_id'],
          references: { schema: 'public', table: 'workspaces', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'messages',
        foreignKey: {
          name: 'messages_conversation_id_fkey',
          columns: ['conversation_id'],
          references: { schema: 'public', table: 'conversations', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'messages',
        foreignKey: {
          name: 'messages_workspace_id_fkey',
          columns: ['workspace_id'],
          references: { schema: 'public', table: 'workspaces', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'visitors',
        foreignKey: {
          name: 'visitors_workspace_id_fkey',
          columns: ['workspace_id'],
          references: { schema: 'public', table: 'workspaces', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
