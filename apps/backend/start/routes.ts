/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'
const UnitsController = () => import('#controllers/units_controller')
const LevelsController = () => import('#controllers/levels_controller')
const UserSettingsController = () => import('#controllers/user_settings_controller')

const StudentsController = () => import('#controllers/students_controller')

router.get('/', () => {
  return { hello: 'world' }
})

router
  .group(() => {
    router
      .group(() => {
        router.post('signup', [controllers.NewAccount, 'store'])
        router.post('login', [controllers.AccessTokens, 'store'])
      })
      .prefix('auth')
      .as('auth')

    router
      .group(() => {
        router.get('profile', [controllers.Profile, 'show'])
        router.get('activity', [controllers.Profile, 'activity'])
        router.post('logout', [controllers.AccessTokens, 'destroy'])
        router.get('settings', [UserSettingsController, 'show'])
        router.put('settings', [UserSettingsController, 'update'])
      })
      .prefix('account')
      .as('profile')
      .use(middleware.auth())

    router
      .group(() => {
        router.get('students', [StudentsController, 'index'])
        router.post('students', [StudentsController, 'store'])
        router.delete('students/:id', [StudentsController, 'destroy'])
        router.get('students/:id/activity', [StudentsController, 'activity'])
        router.get('students/:id', [StudentsController, 'show'])
        router.put('students/:id/max-level', [StudentsController, 'update'])
      })
      .prefix('admin')
      .use([middleware.auth(), middleware.admin()])

    router.get('units', [UnitsController, 'index']).use(middleware.auth())
    router.get('account/vocabulary', [UnitsController, 'vocabulary']).use(middleware.auth())
    router.get('units/:unitId/levels/:level', [LevelsController, 'show']).use(middleware.auth())
    router
      .post('units/:unitId/levels/:level/complete', [LevelsController, 'complete'])
      .use(middleware.auth())
  })
  .prefix('/api/v1')
