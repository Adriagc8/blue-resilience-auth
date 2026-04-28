"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.up = up;
exports.down = down;
async function up(pgm) {
    pgm.sql('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
    pgm.createTable('tenants', {
        id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
        name: { type: 'varchar(255)', notNull: true },
        country_region: { type: 'varchar(255)' },
        metadata: { type: 'jsonb', default: '{}' },
        created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
        updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    });
    pgm.createTable('roles', {
        id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
        name: { type: 'varchar(255)', notNull: true },
        scopes: { type: 'jsonb', default: '[]' },
        tenant_id: { type: 'uuid', references: 'tenants(id)', onDelete: 'SET NULL' },
        created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
        updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    });
    pgm.createIndex('roles', 'tenant_id');
    pgm.createTable('users', {
        id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
        tenant_id: { type: 'uuid', notNull: true, references: 'tenants(id)', onDelete: 'CASCADE' },
        email: { type: 'varchar(255)', notNull: true },
        password_hash: { type: 'varchar(255)', notNull: true },
        active: { type: 'boolean', notNull: true, default: true },
        regions_allowed: { type: 'jsonb', default: '[]' },
        datasets_allowed: { type: 'jsonb', default: '[]' },
        created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
        updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    });
    pgm.createIndex('users', 'tenant_id');
    pgm.createIndex('users', 'email');
    pgm.createIndex('users', ['tenant_id', 'email'], { unique: true });
    pgm.createTable('user_roles', {
        user_id: { type: 'uuid', notNull: true, references: 'users(id)', onDelete: 'CASCADE' },
        role_id: { type: 'uuid', notNull: true, references: 'roles(id)', onDelete: 'CASCADE' },
    });
    pgm.addConstraint('user_roles', 'user_roles_pkey', { primaryKey: ['user_id', 'role_id'] });
    pgm.createIndex('user_roles', 'user_id');
    pgm.createIndex('user_roles', 'role_id');
    pgm.createTable('refresh_tokens', {
        id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
        user_id: { type: 'uuid', notNull: true, references: 'users(id)', onDelete: 'CASCADE' },
        token_hash: { type: 'varchar(512)', notNull: true },
        expires_at: { type: 'timestamptz', notNull: true },
        revoked_at: { type: 'timestamptz' },
        created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    });
    pgm.createIndex('refresh_tokens', 'user_id');
    pgm.createIndex('refresh_tokens', 'token_hash', { unique: true });
    pgm.createIndex('refresh_tokens', 'expires_at');
    pgm.sql(`
    CREATE TYPE audit_action AS ENUM (
      'login_success',
      'login_failure',
      'permission_change',
      'logout',
      'token_revoked'
    );
  `);
    pgm.createTable('audit_log', {
        id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
        user_id: { type: 'uuid', references: 'users(id)', onDelete: 'SET NULL' },
        action: { type: 'audit_action', notNull: true },
        details: { type: 'jsonb', default: '{}' },
        ip: { type: 'varchar(45)' },
        created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    });
    pgm.createIndex('audit_log', 'user_id');
    pgm.createIndex('audit_log', 'created_at');
    pgm.createIndex('audit_log', 'action');
}
async function down(pgm) {
    pgm.dropTable('audit_log');
    pgm.sql('DROP TYPE audit_action');
    pgm.dropTable('refresh_tokens');
    pgm.dropTable('user_roles');
    pgm.dropTable('users');
    pgm.dropTable('roles');
    pgm.dropTable('tenants');
}
//# sourceMappingURL=17308128000000_initial_schema.js.map