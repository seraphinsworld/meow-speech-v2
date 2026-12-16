import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'auth.new_account.store': { paramsTuple?: []; params?: {} }
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.profile.activity': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'profile.user_settings.show': { paramsTuple?: []; params?: {} }
    'profile.user_settings.update': { paramsTuple?: []; params?: {} }
    'students.index': { paramsTuple?: []; params?: {} }
    'students.store': { paramsTuple?: []; params?: {} }
    'students.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'students.activity': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'students.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'students.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'units.index': { paramsTuple?: []; params?: {} }
    'units.vocabulary': { paramsTuple?: []; params?: {} }
    'levels.show': { paramsTuple: [ParamValue,ParamValue]; params: {'unitId': ParamValue,'level': ParamValue} }
    'levels.complete': { paramsTuple: [ParamValue,ParamValue]; params: {'unitId': ParamValue,'level': ParamValue} }
  }
  GET: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.profile.activity': { paramsTuple?: []; params?: {} }
    'profile.user_settings.show': { paramsTuple?: []; params?: {} }
    'students.index': { paramsTuple?: []; params?: {} }
    'students.activity': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'students.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'units.index': { paramsTuple?: []; params?: {} }
    'units.vocabulary': { paramsTuple?: []; params?: {} }
    'levels.show': { paramsTuple: [ParamValue,ParamValue]; params: {'unitId': ParamValue,'level': ParamValue} }
  }
  HEAD: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.profile.activity': { paramsTuple?: []; params?: {} }
    'profile.user_settings.show': { paramsTuple?: []; params?: {} }
    'students.index': { paramsTuple?: []; params?: {} }
    'students.activity': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'students.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'units.index': { paramsTuple?: []; params?: {} }
    'units.vocabulary': { paramsTuple?: []; params?: {} }
    'levels.show': { paramsTuple: [ParamValue,ParamValue]; params: {'unitId': ParamValue,'level': ParamValue} }
  }
  POST: {
    'auth.new_account.store': { paramsTuple?: []; params?: {} }
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'students.store': { paramsTuple?: []; params?: {} }
    'levels.complete': { paramsTuple: [ParamValue,ParamValue]; params: {'unitId': ParamValue,'level': ParamValue} }
  }
  PUT: {
    'profile.user_settings.update': { paramsTuple?: []; params?: {} }
    'students.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'students.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}