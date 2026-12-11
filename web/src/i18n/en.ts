import type { Messages } from './types.ts'

/** Interface texts in English. Same keys as fr.ts. */
export const en: Messages = {
  'app.name': 'Yekola',
  'app.tagline': 'Learn digital skills, step by step.',

  'common.retry': 'Try again',
  'common.loading': 'Loading…',
  'common.sending': 'Sending…',
  'common.back_home': 'Back to home',

  'loading.page': 'Loading page',

  'offline.title': 'No connection',
  'offline.text': 'Check your internet connection, then try again.',

  'home.start': 'Get started',
  'home.login': 'I already have an account',

  'login.title': 'Log in',

  'not_found.title': 'Page not found',
  'not_found.text': 'This page does not exist or has moved.',

  'error.title': 'Oops, something went wrong',
  'error.text': 'Something went wrong. Try again in a moment.',

  'settings.theme': 'Theme',
  'settings.theme.light': 'Light',
  'settings.theme.dark': 'Dark',
  'settings.theme.auto': 'Automatic',
  'settings.language': 'Language',

  'demo.title': 'Demo (development)',
  'demo.welcome': 'Hello {name}, you have {count} lessons to do.',
  'demo.api': 'Call the API',
  'demo.api_ok': 'API reachable, CSRF token received.',

  'common.continue': 'Continue',
  'common.skip': 'Skip',
  'common.back': 'Back',
  'common.or': 'or',
  'common.logout': 'Log out',
  'common.cancel': 'Cancel',

  'auth.full_name': 'Your name',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.password_hint': 'At least 8 characters.',
  'auth.show_password': 'Show password',
  'auth.hide_password': 'Hide password',
  'auth.remember': 'Stay logged in',
  'auth.remember_hint': 'Leave unchecked on a shared computer or phone.',
  'auth.google': 'Continue with Google',

  'signup.title': 'Create your account',
  'signup.submit': 'Create my account',
  'signup.has_account': 'Already have an account?',
  'signup.login_link': 'Log in',

  'login.submit': 'Log in',
  'login.forgot': 'Forgot your password?',
  'login.no_account': 'No account yet?',
  'login.signup_link': 'Sign up',
  'login.password_changed': 'Password changed. Log in with the new one.',

  'forgot.title': 'Forgot password',
  'forgot.intro': 'Enter your account email: we will send you a 6-digit code.',
  'forgot.send': 'Get the code',
  'forgot.code_sent': 'If an account exists for {email}, a code has just been sent to it.',
  'forgot.new_password': 'New password',
  'forgot.submit': 'Change password',
  'forgot.other_email': 'Use another email',

  'code.label': '6-digit code',
  'code.digit': 'Digit {n} of 6',
  'code.resend': 'Resend the code',
  'code.resend_in': 'Resend the code in {seconds} s',
  'code.resent': 'New code sent.',

  'verify.title': 'Verify your email',
  'verify.intro': 'We sent a 6-digit code to {email}.',
  'verify.submit': 'Verify',
  'verify.later': 'Later',
  'verify.wrong_email': 'Wrong email? Change it',
  'verify.new_email': 'New email',
  'verify.current_password': 'Your current password',
  'verify.change_submit': 'Change email',
  'verify.email_changed': 'Email changed. A new code was sent to {email}.',

  'banner.verify': 'Verify your email to do the exercises.',
  'banner.verify_action': 'Verify',

  'google.loading': 'Signing in with Google…',
  'google.error_title': 'Could not sign in with Google',
  'google.back': 'Back to log in',
  'google.E_GOOGLE_DISABLED': 'Sign-in with Google is not available right now.',
  'google.E_GOOGLE_CANCELLED': 'Sign-in with Google was cancelled.',
  'google.E_GOOGLE_STATE': 'Sign-in with Google expired. Try again.',
  'google.E_GOOGLE_FAILED': 'Google did not answer correctly. Try again in a moment.',
  'google.E_GOOGLE_EMAIL_NOT_VERIFIED':
    'Your email address is not confirmed by Google. Confirm it with Google, or sign up with your email and a password.',
  'google.E_GOOGLE_ALREADY_LINKED':
    'This Google account is already linked to another Yekola account.',
  'google.E_GOOGLE_ACCOUNT_HAS_GOOGLE':
    'This Yekola account is already linked to another Google account. Unlink it first in the settings.',
  'google.E_GOOGLE_LOGIN_REQUIRED': 'Log in to Yekola, then link Google from the settings.',
  'google.E_EMAIL_NOT_VERIFIED':
    'Verify your email address first: type the code you received by email.',

  'onboarding.title': 'Welcome to Yekola!',
  'onboarding.intro': '4 short questions to get to know you. Skip any you like.',
  'onboarding.step': 'Question {n} of {total}',
  'onboarding.finish': 'Finish',
  'onboarding.goal.title': 'Why do you want to learn?',
  'onboarding.goal.trouver_emploi': 'Find a job',
  'onboarding.goal.changer_de_metier': 'Change careers',
  'onboarding.goal.freelance': 'Work as a freelancer',
  'onboarding.goal.creer_projet': 'Build my own project',
  'onboarding.goal.etudes': 'For my studies',
  'onboarding.goal.curiosite': 'Out of curiosity',
  'onboarding.experience.title': 'Have you ever written code?',
  'onboarding.experience.jamais': 'Never',
  'onboarding.experience.un_peu': 'A little',
  'onboarding.experience.bases': 'I know the basics',
  'onboarding.experience.regulier': 'I write code often',
  'onboarding.dailyMinutes.title': 'How much time per day?',
  'onboarding.dailyMinutes.option': '{n} min a day',
  'onboarding.source.title': 'How did you hear about Yekola?',
  'onboarding.source.bouche_a_oreille': 'Word of mouth',
  'onboarding.source.whatsapp': 'WhatsApp',
  'onboarding.source.facebook': 'Facebook',
  'onboarding.source.tiktok': 'TikTok',
  'onboarding.source.youtube': 'YouTube',
  'onboarding.source.instagram': 'Instagram',
  'onboarding.source.telegram': 'Telegram',
  'onboarding.source.ecole': 'At school or university',
  'onboarding.source.recherche': 'Searching the internet',
  'onboarding.source.autre': 'Other',

  'learn.title': 'My course',
  'learn.hello': 'Hello {name}!',
  'learn.soon': 'Your courses will be here very soon.',
}
