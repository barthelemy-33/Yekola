import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'csrf': { paramsTuple?: []; params?: {} }
    'auth.signup': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.google.redirect': { paramsTuple?: []; params?: {} }
    'auth.google.callback': { paramsTuple?: []; params?: {} }
    'auth.password.forgot': { paramsTuple?: []; params?: {} }
    'auth.password.reset': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'auth.me': { paramsTuple?: []; params?: {} }
    'courses.index': { paramsTuple?: []; params?: {} }
    'courses.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'courses.enroll': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'lessons.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'lessons.quiz.start': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'lessons.quiz.answer': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'exercises.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'exercises.submit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account.locale': { paramsTuple?: []; params?: {} }
    'account.profile': { paramsTuple?: []; params?: {} }
    'account.email.update': { paramsTuple?: []; params?: {} }
    'account.password': { paramsTuple?: []; params?: {} }
    'account.confirmationCode': { paramsTuple?: []; params?: {} }
    'account.destroy': { paramsTuple?: []; params?: {} }
    'account.email.verification': { paramsTuple?: []; params?: {} }
    'account.google.redirect': { paramsTuple?: []; params?: {} }
    'account.google.unlink': { paramsTuple?: []; params?: {} }
    'account.email.verify': { paramsTuple?: []; params?: {} }
    'onboarding.show': { paramsTuple?: []; params?: {} }
    'onboarding.update': { paramsTuple?: []; params?: {} }
    'admin.stats': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'csrf': { paramsTuple?: []; params?: {} }
    'auth.google.redirect': { paramsTuple?: []; params?: {} }
    'auth.google.callback': { paramsTuple?: []; params?: {} }
    'auth.me': { paramsTuple?: []; params?: {} }
    'courses.index': { paramsTuple?: []; params?: {} }
    'courses.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'lessons.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'exercises.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account.google.redirect': { paramsTuple?: []; params?: {} }
    'onboarding.show': { paramsTuple?: []; params?: {} }
    'admin.stats': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'csrf': { paramsTuple?: []; params?: {} }
    'auth.google.redirect': { paramsTuple?: []; params?: {} }
    'auth.google.callback': { paramsTuple?: []; params?: {} }
    'auth.me': { paramsTuple?: []; params?: {} }
    'courses.index': { paramsTuple?: []; params?: {} }
    'courses.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'lessons.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'exercises.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account.google.redirect': { paramsTuple?: []; params?: {} }
    'onboarding.show': { paramsTuple?: []; params?: {} }
    'admin.stats': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'auth.signup': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.password.forgot': { paramsTuple?: []; params?: {} }
    'auth.password.reset': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'courses.enroll': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'lessons.quiz.start': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'lessons.quiz.answer': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'exercises.submit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account.confirmationCode': { paramsTuple?: []; params?: {} }
    'account.email.verification': { paramsTuple?: []; params?: {} }
    'account.email.verify': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'account.locale': { paramsTuple?: []; params?: {} }
    'account.profile': { paramsTuple?: []; params?: {} }
    'account.email.update': { paramsTuple?: []; params?: {} }
    'account.password': { paramsTuple?: []; params?: {} }
    'onboarding.update': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'account.destroy': { paramsTuple?: []; params?: {} }
    'account.google.unlink': { paramsTuple?: []; params?: {} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}