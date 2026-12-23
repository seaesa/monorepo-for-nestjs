import { subject } from '@casl/ability';
import { describe, expect, it } from 'vitest';

import type { AuthUser } from '../auth';

import { defineAbilityFor } from './ability';

const user: AuthUser = { id: 'u1', email: 'u1@example.com', role: 'USER' };
const admin: AuthUser = { id: 'a1', email: 'a1@example.com', role: 'ADMIN' };
const owned = (type: 'Task' | 'StoredFile', ownerId: string) => subject(type, { ownerId } as never);

describe('defineAbilityFor', () => {
  it.each(['Task', 'StoredFile'] as const)('lets a user manage only their own: %s', (type) => {
    const ability = defineAbilityFor(user);

    for (const action of ['read', 'update', 'delete'] as const) {
      expect(ability.can(action, owned(type, 'u1'))).toBe(true);
      expect(ability.can(action, owned(type, 'someone-else'))).toBe(false);
    }
  });

  it('lets an admin manage every record', () => {
    expect(defineAbilityFor(admin).can('delete', owned('Task', 'someone-else'))).toBe(true);
  });
});
