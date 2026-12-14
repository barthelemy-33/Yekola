import { describe, expect, test } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { routes } from '../router.tsx'
import { makeGuest, makeUser, renderRoutes } from '../test/render.tsx'
import { apiErrors, fakeApi } from '../test/fake_api.ts'
import { soundsEnabled } from '../lib/sounds.ts'
import type { User } from '../lib/types.ts'

type Routes = Parameters<typeof fakeApi>[0]

/** Compte Google sans mot de passe. */
const googleOnly = makeUser({ hasPassword: false, googleLinked: true })

const ONBOARDING = {
  status: 200,
  body: {
    data: {
      answers: { dailyMinutes: 10 },
      choices: { dailyMinutes: [5, 10, 15, 30] },
    },
  },
}

function currentUrl(router: { state: { location: { pathname: string; search: string } } }) {
  return router.state.location.pathname + router.state.location.search
}

async function openSettings(user: User = makeUser(), extra: Routes = {}) {
  const api = fakeApi({ 'GET /onboarding': ONBOARDING, ...extra })
  const rendered = renderRoutes(routes, '/reglages', { user })
  await screen.findByRole('heading', { level: 1, name: 'Réglages' })
  return { api, ...rendered }
}

function section(name: string) {
  return screen.getByRole('region', { name })
}

async function typeCode(code: string) {
  const user = userEvent.setup()
  await user.click(screen.getByLabelText('Chiffre 1 sur 6'))
  await user.paste(code)
}

describe('réglages : profil', () => {
  test('nom : enregistré, et l’erreur de champ sous le champ', async () => {
    let attempt = 0
    const { api } = await openSettings(makeUser(), {
      'PUT /account/profile': () => {
        attempt++
        if (attempt === 1) {
          return {
            status: 422,
            body: apiErrors({ field: 'fullName', message: 'Au moins 2 caractères.' }),
          }
        }
        return { status: 200, body: { data: makeUser({ fullName: 'Awa Mbuyi' }) } }
      },
    })
    const user = userEvent.setup()
    const name = within(section('Profil')).getByLabelText('Ton nom')
    expect(name).toHaveValue('Mado Kabeya')
    await user.clear(name)
    await user.type(name, 'A')
    await user.click(within(section('Profil')).getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByText('Au moins 2 caractères.')).toBeInTheDocument()

    await user.type(name, 'wa Mbuyi')
    await user.click(within(section('Profil')).getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByText('Nom enregistré.')).toBeInTheDocument()
    expect(api.callsTo('PUT /account/profile')[1]?.body).toEqual({ fullName: 'Awa Mbuyi' })
  })

  test('objectif quotidien : la réponse actuelle, puis un autre choix, puis « Aucun »', async () => {
    const { api } = await openSettings(makeUser(), {
      'PUT /account/profile': { status: 200, body: { data: makeUser() } },
    })
    const group = await screen.findByRole('group', { name: 'Objectif quotidien' })
    expect(within(group).getByRole('button', { name: '10 min' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    const user = userEvent.setup()
    await user.click(within(group).getByRole('button', { name: '15 min' }))
    await waitFor(() =>
      expect(within(group).getByRole('button', { name: '15 min' })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
    )
    await user.click(within(group).getByRole('button', { name: 'Aucun' }))
    await waitFor(() =>
      expect(within(group).getByRole('button', { name: 'Aucun' })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
    )
    const bodies = []
    for (const call of api.callsTo('PUT /account/profile')) {
      bodies.push(call.body)
    }
    expect(bodies).toEqual([{ dailyMinutes: 15 }, { dailyMinutes: null }])
  })

  test('sons : désactivés puis réactivés, gardés sur l’appareil', async () => {
    await openSettings()
    const group = screen.getByRole('group', { name: 'Sons' })
    const user = userEvent.setup()
    await user.click(within(group).getByRole('button', { name: 'Désactivés' }))
    expect(within(group).getByRole('button', { name: 'Désactivés' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(soundsEnabled()).toBe(false)
    await user.click(within(group).getByRole('button', { name: 'Activés' }))
    expect(soundsEnabled()).toBe(true)
  })

  test('invité : seulement l’apparence et sa carte « Crée ton profil »', async () => {
    fakeApi({})
    renderRoutes(routes, '/reglages', {
      user: makeGuest({ onboardingCompletedAt: '2026-12-01T10:00:00.000Z' }),
    })
    await screen.findByRole('heading', { level: 1, name: 'Réglages' })
    expect(screen.getByRole('region', { name: 'Apparence et sons' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Email' })).toBeNull()
    expect(screen.queryByRole('region', { name: 'Supprimer mon compte' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Déconnexion' })).toBeNull()
  })
})

describe('réglages : email', () => {
  test('changer d’email avec le mot de passe, puis le vérifier ici même', async () => {
    const changed = makeUser({ email: 'awa@yekola.dev', emailVerified: false })
    const { api } = await openSettings(makeUser(), {
      'PUT /account/email': { status: 200, body: { data: changed } },
      'POST /account/email/verify': {
        status: 200,
        body: { data: makeUser({ email: 'awa@yekola.dev' }) },
      },
    })
    const card = section('Email')
    expect(within(card).getByText('mado@yekola.dev')).toBeInTheDocument()
    expect(within(card).getByTestId('email-status')).toHaveTextContent('Vérifié')

    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: "Changer d'email" }))
    expect(within(card).getByText(/tes autres appareils seront déconnectés/)).toBeInTheDocument()
    await user.type(within(card).getByLabelText('Nouvel email'), 'awa@yekola.dev')
    await user.type(within(card).getByLabelText('Ton mot de passe actuel'), 'motdepasse123')
    await user.click(within(card).getByRole('button', { name: "Changer l'email" }))

    expect(
      await within(card).findByText(
        'Email changé. Un code de vérification est parti vers awa@yekola.dev.'
      )
    ).toBeInTheDocument()
    expect(api.callsTo('PUT /account/email')[0]?.body).toEqual({
      email: 'awa@yekola.dev',
      password: 'motdepasse123',
    })
    expect(within(card).getByTestId('email-status')).toHaveTextContent('Pas encore vérifié')

    await typeCode('123456')
    await waitFor(() =>
      expect(within(card).getByTestId('email-status')).toHaveTextContent('Vérifié')
    )
  })

  test('mot de passe faux : le message de l’API, rien ne change', async () => {
    await openSettings(makeUser(), {
      'PUT /account/email': {
        status: 422,
        body: apiErrors({ code: 'E_WRONG_PASSWORD', message: 'Mot de passe incorrect.' }),
      },
    })
    const card = section('Email')
    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: "Changer d'email" }))
    await user.type(within(card).getByLabelText('Nouvel email'), 'awa@yekola.dev')
    await user.type(within(card).getByLabelText('Ton mot de passe actuel'), 'faux')
    await user.click(within(card).getByRole('button', { name: "Changer l'email" }))
    expect(await within(card).findByText('Mot de passe incorrect.')).toBeInTheDocument()
    expect(within(card).getByLabelText('Nouvel email')).toHaveValue('awa@yekola.dev')
  })

  test('compte Google sans mot de passe : « Recevoir un code », puis le code', async () => {
    const { api } = await openSettings(googleOnly, {
      'POST /account/confirmation-code': { status: 200, body: { message: 'ok' } },
      'PUT /account/email': {
        status: 200,
        body: { data: { ...googleOnly, email: 'awa@yekola.dev', emailVerified: false } },
      },
    })
    const card = section('Email')
    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: "Changer d'email" }))
    expect(within(card).queryByLabelText('Ton mot de passe actuel')).toBeNull()
    const submit = within(card).getByRole('button', { name: "Changer l'email" })
    expect(submit).toBeDisabled()
    await user.type(within(card).getByLabelText('Nouvel email'), 'awa@yekola.dev')
    await user.click(within(card).getByRole('button', { name: 'Recevoir un code' }))
    expect(await within(card).findByText('Code envoyé à mado@yekola.dev.')).toBeInTheDocument()
    expect(api.callsTo('POST /account/confirmation-code')[0]?.body).toEqual({
      action: 'change_email',
    })
    await typeCode('654321')
    await user.click(submit)
    await waitFor(() =>
      expect(api.callsTo('PUT /account/email')[0]?.body).toEqual({
        email: 'awa@yekola.dev',
        code: '654321',
      })
    )
  })
})

describe('réglages : mot de passe', () => {
  test('changer : les 3 champs envoyés, message, autres appareils déconnectés', async () => {
    const { api } = await openSettings(makeUser(), {
      'PUT /account/password': { status: 200, body: { message: 'ok' } },
    })
    const card = section('Mot de passe')
    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: 'Changer mon mot de passe' }))
    await user.type(within(card).getByLabelText('Ton mot de passe actuel'), 'ancien12345')
    await user.type(within(card).getByLabelText('Nouveau mot de passe'), 'nouveau12345')
    await user.type(within(card).getByLabelText('Confirme le nouveau mot de passe'), 'nouveau12345')
    await user.click(within(card).getByRole('button', { name: 'Changer le mot de passe' }))
    expect(
      await within(card).findByText('Mot de passe changé. Tes autres appareils sont déconnectés.')
    ).toBeInTheDocument()
    expect(api.callsTo('PUT /account/password')[0]?.body).toEqual({
      currentPassword: 'ancien12345',
      password: 'nouveau12345',
      passwordConfirmation: 'nouveau12345',
    })
  })

  test('mot de passe actuel faux (et 429) : le message de l’API', async () => {
    await openSettings(makeUser(), {
      'PUT /account/password': {
        status: 429,
        body: apiErrors({
          code: 'E_TOO_MANY_REQUESTS',
          message: 'Trop d’essais. Réessaie dans 15 minutes.',
        }),
      },
    })
    const card = section('Mot de passe')
    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: 'Changer mon mot de passe' }))
    await user.click(within(card).getByRole('button', { name: 'Changer le mot de passe' }))
    expect(
      await within(card).findByText('Trop d’essais. Réessaie dans 15 minutes.')
    ).toBeInTheDocument()
  })

  test('compte Google sans mot de passe : lien pour en créer un', async () => {
    await openSettings(googleOnly)
    const card = section('Mot de passe')
    expect(within(card).getByRole('link', { name: 'Créer un mot de passe' })).toHaveAttribute(
      'href',
      '/mot-de-passe-oublie'
    )
  })
})

describe('réglages : Google', () => {
  test('pas relié, email vérifié : vrai lien vers l’API', async () => {
    await openSettings()
    expect(
      within(section('Google')).getByRole('link', { name: 'Relier mon compte Google' })
    ).toHaveAttribute('href', '/api/account/google/redirect')
  })

  test('pas relié, email pas vérifié : d’abord vérifier', async () => {
    await openSettings(makeUser({ emailVerified: false }))
    const card = section('Google')
    expect(within(card).queryByRole('link', { name: 'Relier mon compte Google' })).toBeNull()
    expect(within(card).getByText(/Vérifie d'abord ton email/)).toBeInTheDocument()
  })

  test('relié avec un mot de passe : délier après confirmation', async () => {
    const { api } = await openSettings(makeUser({ googleLinked: true }), {
      'DELETE /account/google': { status: 200, body: { data: makeUser({ googleLinked: false }) } },
    })
    const card = section('Google')
    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: 'Délier Google' }))
    expect(api.callsTo('DELETE /account/google')).toHaveLength(0)
    await user.click(within(card).getByRole('button', { name: 'Oui, délier Google' }))
    expect(await within(card).findByText('Compte Google délié.')).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: 'Relier mon compte Google' })).toBeInTheDocument()
  })

  test('seul moyen de connexion : pas de « Délier », on explique', async () => {
    await openSettings(googleOnly)
    const card = section('Google')
    expect(within(card).queryByRole('button', { name: 'Délier Google' })).toBeNull()
    expect(within(card).getByText(/C'est ton seul moyen de connexion/)).toBeInTheDocument()
  })

  test('retour de Google après « Relier » : les réglages, avec un message', async () => {
    fakeApi({
      'GET /auth/me': { status: 200, body: { data: makeUser({ googleLinked: true }) } },
      'GET /onboarding': ONBOARDING,
    })
    const { router } = renderRoutes(routes, '/google?intent=link&status=ok', { user: makeUser() })
    expect(
      await screen.findByText('Compte Google relié.', { selector: '[role="status"]' })
    ).toBeInTheDocument()
    expect(currentUrl(router)).toBe('/reglages')
  })
})

describe('réglages : suppression du compte', () => {
  test('en deux temps, puis l’accueil avec « Compte supprimé » et les brouillons effacés', async () => {
    localStorage.setItem('yekola.exercise.draft.1.9', '<h1>x</h1>')
    localStorage.setItem('yekola.exercise.draft.2.9', 'autre élève')
    const { api, router } = await openSettings(makeUser(), {
      'DELETE /account': { status: 204 },
    })
    const card = section('Supprimer mon compte')
    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: 'Supprimer mon compte' }))
    expect(within(card).getByText(/tes XP et ta série/)).toBeInTheDocument()
    const final = within(card).getByRole('button', { name: 'Supprimer définitivement' })
    expect(final).toBeDisabled()
    await user.type(within(card).getByLabelText('Ton mot de passe actuel'), 'motdepasse123')
    await user.click(final)

    expect(await screen.findByText('Ton compte a été supprimé.')).toBeInTheDocument()
    expect(currentUrl(router)).toBe('/')
    expect(api.callsTo('DELETE /account')[0]?.body).toEqual({ password: 'motdepasse123' })
    expect(localStorage.getItem('yekola.exercise.draft.1.9')).toBeNull()
    expect(localStorage.getItem('yekola.exercise.draft.2.9')).toBe('autre élève')
  })

  test('« Annuler » revient en arrière sans rien envoyer ; admin : le refus de l’API', async () => {
    const { api } = await openSettings(makeUser({ role: 'admin' }), {
      'DELETE /account': {
        status: 403,
        body: apiErrors({
          code: 'E_ADMIN_ACCOUNT',
          message: 'Un compte admin ne se supprime pas ici.',
        }),
      },
    })
    const card = section('Supprimer mon compte')
    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: 'Supprimer mon compte' }))
    await user.click(within(card).getByRole('button', { name: 'Annuler' }))
    expect(within(card).queryByRole('button', { name: 'Supprimer définitivement' })).toBeNull()
    expect(api.callsTo('DELETE /account')).toHaveLength(0)

    await user.click(within(card).getByRole('button', { name: 'Supprimer mon compte' }))
    await user.type(within(card).getByLabelText('Ton mot de passe actuel'), 'motdepasse123')
    await user.click(within(card).getByRole('button', { name: 'Supprimer définitivement' }))
    expect(
      await within(card).findByText('Un compte admin ne se supprime pas ici.')
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Réglages' })).toBeInTheDocument()
  })

  test('compte Google sans mot de passe : supprimé avec le code reçu', async () => {
    const { api } = await openSettings(googleOnly, {
      'POST /account/confirmation-code': { status: 200, body: { message: 'ok' } },
      'DELETE /account': { status: 204 },
    })
    const card = section('Supprimer mon compte')
    const user = userEvent.setup()
    await user.click(within(card).getByRole('button', { name: 'Supprimer mon compte' }))
    await user.click(within(card).getByRole('button', { name: 'Recevoir un code' }))
    expect(api.callsTo('POST /account/confirmation-code')[0]?.body).toEqual({
      action: 'delete_account',
    })
    await within(card).findByLabelText('Chiffre 1 sur 6')
    await typeCode('111222')
    await user.click(within(card).getByRole('button', { name: 'Supprimer définitivement' }))
    expect(await screen.findByText('Ton compte a été supprimé.')).toBeInTheDocument()
    expect(api.callsTo('DELETE /account')[0]?.body).toEqual({ code: '111222' })
  })
})

describe('mot de passe oublié, élève connecté', () => {
  test('prévenu, email déjà rempli, puis reconnexion avec le nouveau mot de passe', async () => {
    const api = fakeApi({
      'POST /auth/password/forgot': { status: 200, body: { message: 'ok' } },
      'POST /auth/password/reset': { status: 200, body: { message: 'ok' } },
    })
    const { router } = renderRoutes(routes, '/mot-de-passe-oublie', { user: makeUser() })
    expect(
      await screen.findByRole('heading', { name: 'Changer mon mot de passe' })
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Tu seras déconnecté, puis tu te reconnecteras avec ton nouveau mot de passe.'
      )
    ).toBeInTheDocument()
    expect(
      screen.getByText('Un code à 6 chiffres va partir vers mado@yekola.dev.')
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Email')).toBeNull()
    expect(screen.getByRole('link', { name: 'Retour' })).toHaveAttribute('href', '/reglages')

    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Recevoir le code' }))
    expect(api.callsTo('POST /auth/password/forgot')[0]?.body).toEqual({ email: 'mado@yekola.dev' })
    await screen.findByLabelText('Chiffre 1 sur 6')
    expect(screen.queryByRole('button', { name: 'Utiliser un autre email' })).toBeNull()
    await typeCode('123456')
    await user.type(screen.getByLabelText('Nouveau mot de passe'), 'nouveau12345')
    await user.click(screen.getByRole('button', { name: 'Changer le mot de passe' }))

    await waitFor(() => expect(currentUrl(router)).toBe('/connexion'))
    expect(await screen.findByLabelText('Email')).toHaveValue('mado@yekola.dev')
    expect(api.callsTo('POST /auth/password/reset')[0]?.body).toMatchObject({
      email: 'mado@yekola.dev',
      code: '123456',
      password: 'nouveau12345',
    })
  })

  test('compte Google sans mot de passe : « Créer un mot de passe »', async () => {
    fakeApi({})
    renderRoutes(routes, '/mot-de-passe-oublie', { user: googleOnly })
    expect(
      await screen.findByRole('heading', { name: 'Créer un mot de passe' })
    ).toBeInTheDocument()
  })

  test('visiteur : la page habituelle (champ email, retour à la connexion)', async () => {
    fakeApi({})
    renderRoutes(routes, '/mot-de-passe-oublie')
    expect(await screen.findByRole('heading', { name: 'Mot de passe oublié' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('')
    expect(screen.queryByText(/Tu seras déconnecté/)).toBeNull()
  })
})
