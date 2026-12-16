/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    newAccount: {
      store: typeof routes['auth.new_account.store']
    }
    accessTokens: {
      store: typeof routes['auth.access_tokens.store']
    }
  }
  profile: {
    profile: {
      show: typeof routes['profile.profile.show']
      activity: typeof routes['profile.profile.activity']
    }
    accessTokens: {
      destroy: typeof routes['profile.access_tokens.destroy']
    }
    userSettings: {
      show: typeof routes['profile.user_settings.show']
      update: typeof routes['profile.user_settings.update']
    }
  }
  students: {
    index: typeof routes['students.index']
    store: typeof routes['students.store']
    destroy: typeof routes['students.destroy']
    activity: typeof routes['students.activity']
    show: typeof routes['students.show']
    update: typeof routes['students.update']
  }
  units: {
    index: typeof routes['units.index']
    vocabulary: typeof routes['units.vocabulary']
  }
  levels: {
    show: typeof routes['levels.show']
    complete: typeof routes['levels.complete']
  }
}
