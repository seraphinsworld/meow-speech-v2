/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'auth.new_account.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/signup',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"signup"]],
    types: placeholder as Registry['auth.new_account.store']['types'],
  },
  'auth.access_tokens.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"login"]],
    types: placeholder as Registry['auth.access_tokens.store']['types'],
  },
  'profile.profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/profile',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"profile"]],
    types: placeholder as Registry['profile.profile.show']['types'],
  },
  'profile.profile.activity': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/activity',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"activity"]],
    types: placeholder as Registry['profile.profile.activity']['types'],
  },
  'profile.access_tokens.destroy': {
    methods: ["POST"],
    pattern: '/api/v1/account/logout',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"logout"]],
    types: placeholder as Registry['profile.access_tokens.destroy']['types'],
  },
  'profile.user_settings.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/settings',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"settings"]],
    types: placeholder as Registry['profile.user_settings.show']['types'],
  },
  'profile.user_settings.update': {
    methods: ["PUT"],
    pattern: '/api/v1/account/settings',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"settings"]],
    types: placeholder as Registry['profile.user_settings.update']['types'],
  },
  'students.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/students',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"students"]],
    types: placeholder as Registry['students.index']['types'],
  },
  'students.store': {
    methods: ["POST"],
    pattern: '/api/v1/admin/students',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"students"]],
    types: placeholder as Registry['students.store']['types'],
  },
  'students.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/admin/students/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"students"],[1,"id"]],
    types: placeholder as Registry['students.destroy']['types'],
  },
  'students.activity': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/students/:id/activity',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"students"],[1,"id"],[0,"activity"]],
    types: placeholder as Registry['students.activity']['types'],
  },
  'students.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/students/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"students"],[1,"id"]],
    types: placeholder as Registry['students.show']['types'],
  },
  'students.update': {
    methods: ["PUT"],
    pattern: '/api/v1/admin/students/:id/max-level',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"students"],[1,"id"],[0,"max-level"]],
    types: placeholder as Registry['students.update']['types'],
  },
  'units.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/units',
    tokens: [[0,"api"],[0,"v1"],[0,"units"]],
    types: placeholder as Registry['units.index']['types'],
  },
  'units.vocabulary': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/vocabulary',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"vocabulary"]],
    types: placeholder as Registry['units.vocabulary']['types'],
  },
  'levels.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/units/:unitId/levels/:level',
    tokens: [[0,"api"],[0,"v1"],[0,"units"],[1,"unitId"],[0,"levels"],[1,"level"]],
    types: placeholder as Registry['levels.show']['types'],
  },
  'levels.complete': {
    methods: ["POST"],
    pattern: '/api/v1/units/:unitId/levels/:level/complete',
    tokens: [[0,"api"],[0,"v1"],[0,"units"],[1,"unitId"],[0,"levels"],[1,"level"],[0,"complete"]],
    types: placeholder as Registry['levels.complete']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
