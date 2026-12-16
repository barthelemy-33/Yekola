import { describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { routes } from '../router.tsx'
import { makeGuest, makeUser, renderRoutes } from '../test/render.tsx'
import { apiErrors, fakeApi } from '../test/fake_api.ts'
import { AVATAR_LAYERS, initialOf, normalizeAvatar } from '../lib/avatar.ts'
import { AvatarArt } from '../components/avatar/avatar_art.tsx'
import { UserAvatar } from '../components/avatar/user_avatar.tsx'

const COURSES = { status: 200, body: { data: [] } }

// Chaque clic redessine les 27 avatars du créateur : lent dans jsdom quand
// toute la suite tourne en parallèle (comme lesson.spec.tsx).
vi.setConfig({ testTimeout: 15_000 })

describe('avatar : numéros et dessin', () => {
  test('numéro inconnu ou couche absente : choix 0 ; numéro connu gardé', () => {
    expect(normalizeAvatar([3, 5, 2, 3, 2, 5])).toEqual([3, 5, 2, 3, 2, 5])
    // Choix ajouté plus tard par le serveur, négatif, décimal : 0
    expect(normalizeAvatar([4, 6, -1, 1.5, 2, 5])).toEqual([0, 0, 0, 0, 2, 5])
    // Ancien avatar sans les dernières couches
    expect(normalizeAvatar([1, 2])).toEqual([1, 2, 0, 0, 0, 0])
    expect(normalizeAvatar([1, 1, 1, 1, 1, 1, 1])).toHaveLength(AVATAR_LAYERS.length)
  })

  test('initiale : première lettre en majuscule, vide sans nom', () => {
    expect(initialOf('  élodie Mbuyi')).toBe('É')
    expect(initialOf(null)).toBe('')
    expect(initialOf('   ')).toBe('')
  })

  test('chaque choix de chaque couche change le dessin', () => {
    const base = [0, 0, 0, 0, 0, 0]
    const { container, unmount } = render(<AvatarArt avatar={base} />)
    const first = container.innerHTML.replace(/_r_[a-z0-9]+_/g, 'id')
    unmount()
    let index = 0
    for (const layer of AVATAR_LAYERS) {
      for (let choice = 1; choice < layer.choices; choice++) {
        const avatar = [...base]
        avatar[index] = choice
        const view = render(<AvatarArt avatar={avatar} />)
        const html = view.container.innerHTML.replace(/_r_[a-z0-9]+_/g, 'id')
        expect(html, `${layer.name} ${choice}`).not.toBe(first)
        view.unmount()
      }
      index += 1
    }
  })

  test('sans avatar : l’initiale ; invité : jamais de dessin', () => {
    const { unmount } = render(<UserAvatar user={makeUser({ avatar: null })} />)
    expect(screen.getByTestId('avatar-initial')).toHaveTextContent('M')
    expect(screen.queryByTestId('avatar-art')).toBeNull()
    unmount()
    render(<UserAvatar user={makeGuest({ avatar: [1, 1, 1, 1, 1, 1] })} />)
    expect(screen.getByTestId('avatar-initial')).toBeInTheDocument()
    expect(screen.queryByTestId('avatar-art')).toBeNull()
  })
})

describe('avatar : profil et créateur', () => {
  test('profil : initiale et « Créer mon avatar » ; avec avatar : le dessin et « Modifier »', async () => {
    fakeApi({ 'GET /courses': COURSES })
    const { unmount } = renderRoutes(routes, '/profil', { user: makeUser() })
    expect(await screen.findByRole('link', { name: 'Créer mon avatar' })).toHaveAttribute(
      'href',
      '/profil/avatar'
    )
    expect(screen.getByTestId('avatar-initial')).toHaveTextContent('M')
    unmount()

    renderRoutes(routes, '/profil', { user: makeUser({ avatar: [1, 1, 1, 1, 1, 1] }) })
    expect(
      await screen.findByRole('link', { name: 'Modifier mon avatar' }, { timeout: 5000 })
    ).toBeInTheDocument()
    expect(screen.getByTestId('avatar-art')).toBeInTheDocument()
    expect(screen.queryByTestId('avatar-initial')).toBeNull()
  })

  test('invité : pas de lien vers le créateur, et la page le renvoie au profil', async () => {
    fakeApi({ 'GET /courses': COURSES })
    const { router } = renderRoutes(routes, '/profil/avatar', { user: makeGuest() })
    await waitFor(() => expect(router.state.location.pathname).toBe('/profil'), { timeout: 5000 })
    expect(screen.queryByRole('link', { name: 'Créer mon avatar' })).toBeNull()
  })

  test('choisir puis enregistrer : la liste de numéros part au serveur', async () => {
    const saved = [2, 1, 0, 1, 2, 5]
    const api = fakeApi({
      'GET /courses': COURSES,
      'PUT /account/avatar': () => ({ status: 200, body: { data: makeUser({ avatar: saved }) } }),
    })
    const { router } = renderRoutes(routes, '/profil/avatar', { user: makeUser() })
    await screen.findByRole('heading', { level: 1, name: 'Mon avatar' })

    // Une rangée par couche, chaque choix porte son nom
    const hair = screen.getByRole('region', { name: 'Coiffure' })
    expect(within(hair).getAllByRole('button')).toHaveLength(6)
    expect(within(hair).getByRole('button', { name: 'Afro' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
    fireEvent.click(within(hair).getByRole('button', { name: 'Afro' }))
    expect(within(hair).getByRole('button', { name: 'Afro' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(within(hair).getByRole('button', { name: 'Cheveux courts' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Peau brune' }))
    fireEvent.click(screen.getByRole('button', { name: 'Lunettes rondes' }))
    fireEvent.click(screen.getByRole('button', { name: 'Chemise en pagne' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fond nuit' }))
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/profil'), { timeout: 5000 })
    const put = api.calls.find((call) => call.method === 'PUT')
    expect(put?.path).toBe('/account/avatar')
    expect(put?.body).toEqual({ avatar: saved })
    expect(
      await screen.findByRole('link', { name: 'Modifier mon avatar' }, { timeout: 5000 })
    ).toBeInTheDocument()
  })

  test('le créateur part de l’avatar enregistré ; erreur du serveur affichée', async () => {
    fakeApi({
      'PUT /account/avatar': {
        status: 422,
        body: apiErrors({ field: 'avatar', message: 'Avatar inconnu' }),
      },
    })
    renderRoutes(routes, '/profil/avatar', { user: makeUser({ avatar: [0, 3, 2, 0, 1, 4] }) })
    expect(await screen.findByRole('button', { name: 'Locks' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(screen.getByRole('button', { name: 'Grands yeux' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Mon avatar' })).toBeInTheDocument()
  })
})
