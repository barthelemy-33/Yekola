/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'csrf': {
    methods: ["GET","HEAD"],
    pattern: '/api/csrf-token',
    tokens: [[0,"api"],[0,"csrf-token"]],
    types: placeholder as Registry['csrf']['types'],
  },
  'auth.signup': {
    methods: ["POST"],
    pattern: '/api/auth/signup',
    tokens: [[0,"api"],[0,"auth"],[0,"signup"]],
    types: placeholder as Registry['auth.signup']['types'],
  },
  'auth.login': {
    methods: ["POST"],
    pattern: '/api/auth/login',
    tokens: [[0,"api"],[0,"auth"],[0,"login"]],
    types: placeholder as Registry['auth.login']['types'],
  },
  'auth.google.redirect': {
    methods: ["GET","HEAD"],
    pattern: '/api/auth/google/redirect',
    tokens: [[0,"api"],[0,"auth"],[0,"google"],[0,"redirect"]],
    types: placeholder as Registry['auth.google.redirect']['types'],
  },
  'auth.google.callback': {
    methods: ["GET","HEAD"],
    pattern: '/api/auth/google/callback',
    tokens: [[0,"api"],[0,"auth"],[0,"google"],[0,"callback"]],
    types: placeholder as Registry['auth.google.callback']['types'],
  },
  'auth.password.forgot': {
    methods: ["POST"],
    pattern: '/api/auth/password/forgot',
    tokens: [[0,"api"],[0,"auth"],[0,"password"],[0,"forgot"]],
    types: placeholder as Registry['auth.password.forgot']['types'],
  },
  'auth.password.reset': {
    methods: ["POST"],
    pattern: '/api/auth/password/reset',
    tokens: [[0,"api"],[0,"auth"],[0,"password"],[0,"reset"]],
    types: placeholder as Registry['auth.password.reset']['types'],
  },
  'auth.logout': {
    methods: ["POST"],
    pattern: '/api/auth/logout',
    tokens: [[0,"api"],[0,"auth"],[0,"logout"]],
    types: placeholder as Registry['auth.logout']['types'],
  },
  'auth.me': {
    methods: ["GET","HEAD"],
    pattern: '/api/auth/me',
    tokens: [[0,"api"],[0,"auth"],[0,"me"]],
    types: placeholder as Registry['auth.me']['types'],
  },
  'courses.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/courses',
    tokens: [[0,"api"],[0,"courses"]],
    types: placeholder as Registry['courses.index']['types'],
  },
  'courses.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/courses/:slug',
    tokens: [[0,"api"],[0,"courses"],[1,"slug"]],
    types: placeholder as Registry['courses.show']['types'],
  },
  'courses.enroll': {
    methods: ["POST"],
    pattern: '/api/courses/:slug/enroll',
    tokens: [[0,"api"],[0,"courses"],[1,"slug"],[0,"enroll"]],
    types: placeholder as Registry['courses.enroll']['types'],
  },
  'lessons.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/lessons/:id',
    tokens: [[0,"api"],[0,"lessons"],[1,"id"]],
    types: placeholder as Registry['lessons.show']['types'],
  },
  'lessons.quiz.start': {
    methods: ["POST"],
    pattern: '/api/lessons/:id/quiz/start',
    tokens: [[0,"api"],[0,"lessons"],[1,"id"],[0,"quiz"],[0,"start"]],
    types: placeholder as Registry['lessons.quiz.start']['types'],
  },
  'lessons.quiz.answer': {
    methods: ["POST"],
    pattern: '/api/lessons/:id/quiz/answer',
    tokens: [[0,"api"],[0,"lessons"],[1,"id"],[0,"quiz"],[0,"answer"]],
    types: placeholder as Registry['lessons.quiz.answer']['types'],
  },
  'exercises.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/exercises/:id',
    tokens: [[0,"api"],[0,"exercises"],[1,"id"]],
    types: placeholder as Registry['exercises.show']['types'],
  },
  'exercises.submit': {
    methods: ["POST"],
    pattern: '/api/exercises/:id/submit',
    tokens: [[0,"api"],[0,"exercises"],[1,"id"],[0,"submit"]],
    types: placeholder as Registry['exercises.submit']['types'],
  },
  'account.locale': {
    methods: ["PUT"],
    pattern: '/api/account/locale',
    tokens: [[0,"api"],[0,"account"],[0,"locale"]],
    types: placeholder as Registry['account.locale']['types'],
  },
  'account.profile': {
    methods: ["PUT"],
    pattern: '/api/account/profile',
    tokens: [[0,"api"],[0,"account"],[0,"profile"]],
    types: placeholder as Registry['account.profile']['types'],
  },
  'account.email.update': {
    methods: ["PUT"],
    pattern: '/api/account/email',
    tokens: [[0,"api"],[0,"account"],[0,"email"]],
    types: placeholder as Registry['account.email.update']['types'],
  },
  'account.password': {
    methods: ["PUT"],
    pattern: '/api/account/password',
    tokens: [[0,"api"],[0,"account"],[0,"password"]],
    types: placeholder as Registry['account.password']['types'],
  },
  'account.confirmationCode': {
    methods: ["POST"],
    pattern: '/api/account/confirmation-code',
    tokens: [[0,"api"],[0,"account"],[0,"confirmation-code"]],
    types: placeholder as Registry['account.confirmationCode']['types'],
  },
  'account.destroy': {
    methods: ["DELETE"],
    pattern: '/api/account',
    tokens: [[0,"api"],[0,"account"]],
    types: placeholder as Registry['account.destroy']['types'],
  },
  'account.email.verification': {
    methods: ["POST"],
    pattern: '/api/account/email/verification',
    tokens: [[0,"api"],[0,"account"],[0,"email"],[0,"verification"]],
    types: placeholder as Registry['account.email.verification']['types'],
  },
  'account.google.redirect': {
    methods: ["GET","HEAD"],
    pattern: '/api/account/google/redirect',
    tokens: [[0,"api"],[0,"account"],[0,"google"],[0,"redirect"]],
    types: placeholder as Registry['account.google.redirect']['types'],
  },
  'account.google.unlink': {
    methods: ["DELETE"],
    pattern: '/api/account/google',
    tokens: [[0,"api"],[0,"account"],[0,"google"]],
    types: placeholder as Registry['account.google.unlink']['types'],
  },
  'account.email.verify': {
    methods: ["POST"],
    pattern: '/api/account/email/verify',
    tokens: [[0,"api"],[0,"account"],[0,"email"],[0,"verify"]],
    types: placeholder as Registry['account.email.verify']['types'],
  },
  'onboarding.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/onboarding',
    tokens: [[0,"api"],[0,"onboarding"]],
    types: placeholder as Registry['onboarding.show']['types'],
  },
  'onboarding.update': {
    methods: ["PUT"],
    pattern: '/api/onboarding',
    tokens: [[0,"api"],[0,"onboarding"]],
    types: placeholder as Registry['onboarding.update']['types'],
  },
  'admin.stats': {
    methods: ["GET","HEAD"],
    pattern: '/api/admin/stats',
    tokens: [[0,"api"],[0,"admin"],[0,"stats"]],
    types: placeholder as Registry['admin.stats']['types'],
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
