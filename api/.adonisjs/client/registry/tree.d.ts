/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  csrf: typeof routes['csrf']
  auth: {
    signup: typeof routes['auth.signup']
    login: typeof routes['auth.login']
    google: {
      redirect: typeof routes['auth.google.redirect']
      callback: typeof routes['auth.google.callback']
    }
    password: {
      forgot: typeof routes['auth.password.forgot']
      reset: typeof routes['auth.password.reset']
    }
    logout: typeof routes['auth.logout']
    me: typeof routes['auth.me']
  }
  courses: {
    index: typeof routes['courses.index']
    show: typeof routes['courses.show']
    enroll: typeof routes['courses.enroll']
  }
  lessons: {
    show: typeof routes['lessons.show']
    quiz: {
      start: typeof routes['lessons.quiz.start']
      answer: typeof routes['lessons.quiz.answer']
    }
  }
  exercises: {
    show: typeof routes['exercises.show']
    submit: typeof routes['exercises.submit']
  }
  account: {
    locale: typeof routes['account.locale']
    profile: typeof routes['account.profile']
    email: {
      update: typeof routes['account.email.update']
      verification: typeof routes['account.email.verification']
      verify: typeof routes['account.email.verify']
    }
    password: typeof routes['account.password']
    confirmationCode: typeof routes['account.confirmationCode']
    destroy: typeof routes['account.destroy']
    google: {
      redirect: typeof routes['account.google.redirect']
      unlink: typeof routes['account.google.unlink']
    }
  }
  onboarding: {
    show: typeof routes['onboarding.show']
    update: typeof routes['onboarding.update']
  }
  admin: {
    stats: typeof routes['admin.stats']
  }
}
