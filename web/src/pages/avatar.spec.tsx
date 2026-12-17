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
    expect(normalizeAvatar([3, 5, 2, 3, 2, 5, 7, 6, 7])).toEqual([3, 5, 2, 3, 2, 5, 7, 6, 7])
    // Choix ajouté plus tard par le serveur, négatif, décimal : 0
    expect(normalizeAvatar([4, 6, -1, 1.5, 2, 5, 8, 7, 8])).toEqual([0, 0, 0, 0, 2, 5, 0, 0, 0])
    // Avatar enregistré avant les couches de couleur : couleurs à 0
    expect(normalizeAvatar([1, 2, 1, 1, 1, 1])).toEqual([1, 2, 1, 1, 1, 1, 0, 0, 0])
    expect(normalizeAvatar([1, 2])).toEqual([1, 2, 0, 0, 0, 0, 0, 0, 0])
    expect(normalizeAvatar([1, 1, 1, 1, 1, 1, 1, 1, 1, 1])).toHaveLength(AVATAR_LAYERS.length)
  })

  test('initiale : première lettre en majuscule, vide sans nom', () => {
    expect(initialOf('  élodie Mbuyi')).toBe('É')
    expect(initialOf(null)).toBe('')
    expect(initialOf('   ')).toBe('')
  })

  test('chaque choix de chaque couche change le dessin', () => {
    const base = [0, 0, 0, 0, 0, 0, 0, 0, 0]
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

  test('couleurs : posées sur le dessin ; pagne jaune : ronds blancs', () => {
    const { container, unmount } = render(<AvatarArt avatar={[0, 1, 0, 1, 2, 0, 4, 1, 3]} />)
    const svg = container.querySelector('svg') as SVGElement
    expect(svg.style.getPropertyValue('--yk-avatar-hair')).toBe('#C99A3E')
    expect(svg.style.getPropertyValue('--yk-avatar-glasses')).toBe('#1B86EE')
    expect(svg.style.getPropertyValue('--yk-avatar-cloth')).toBe('#FFC72C')
    expect(svg.style.getPropertyValue('--yk-avatar-cloth-dots')).toBe('#FFFFFF')
    unmount()
    const other = render(<AvatarArt avatar={[0, 1, 0, 1, 2, 0, 0, 0, 2]} />)
    const svg2 = other.container.querySelector('svg') as SVGElement
    expect(svg2.style.getPropertyValue('--yk-avatar-hair')).toBe('#1E1612')
    expect(svg2.style.getPropertyValue('--yk-avatar-cloth-dots')).toBe('#FFC72C')
  })

  test('chaque monture et chaque vêtement prennent la couleur choisie', () => {
    for (const glasses of [1, 2, 3]) {
      const view = render(<AvatarArt avatar={[0, 0, 0, glasses, 0, 0, 0, 0, 0]} />)
      expect(
        view.container.querySelector('g[stroke="var(--yk-avatar-glasses)"]'),
        `lunettes ${glasses}`
      ).not.toBeNull()
      view.unmount()
    }
    for (const clothes of [0, 1, 2]) {
      const view = render(<AvatarArt avatar={[0, 0, 0, 0, clothes, 0, 0, 0, 0]} />)
      expect(
        view.container.querySelector('path[fill="var(--yk-avatar-cloth)"]'),
        `vêtement ${clothes}`
      ).not.toBeNull()
      view.unmount()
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

/** Onglet d'une couche du créateur. */
function openTab(name: string) {
  fireEvent.click(screen.getByRole('tab', { name }))
  return screen.getByRole('tabpanel')
}

describe('avatar : profil et menu', () => {
  test('sans avatar : initiale, « Créer mon avatar », et la date d’inscription', async () => {
    fakeApi({ 'GET /courses': COURSES })
    renderRoutes(routes, '/profil', { user: makeUser() })
    expect(await screen.findByRole('link', { name: 'Créer mon avatar' })).toHaveAttribute(
      'href',
      '/profil/avatar'
    )
    expect(screen.getAllByTestId('avatar-initial').length).toBeGreaterThan(0)
    expect(screen.queryByTestId('avatar-art')).toBeNull()
    expect(screen.getByText('Depuis décembre 2026')).toBeInTheDocument()
  })

  test('avec avatar : bannière, crayon « Modifier », et l’avatar dans le menu', async () => {
    fakeApi({ 'GET /courses': COURSES })
    renderRoutes(routes, '/profil', { user: makeUser({ avatar: [1, 1, 1, 1, 1, 1] }) })
    expect(
      await screen.findByRole('link', { name: 'Modifier mon avatar' }, { timeout: 5000 })
    ).toHaveAttribute('href', '/profil/avatar')
    const arts = screen.getAllByTestId('avatar-art')
    const frames = arts.map((art) => art.getAttribute('data-frame'))
    expect(frames).toContain('banner')
    expect(screen.queryByTestId('avatar-initial')).toBeNull()

    // Menu : l'entrée Profil montre l'avatar, immobile
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' })
    const profile = within(nav).getByRole('link', { name: 'Profil' })
    expect(within(profile).getByTestId('avatar-art')).toHaveAttribute('data-frame', 'circle')
    expect(profile.querySelector('.avatar-breathe')).toBeNull()
    // Pas d'animation dans le profil non plus
    expect(document.querySelector('.avatar-breathe')).toBeNull()
  })

  test('menu : initiale sans avatar ; invité : l’icône habituelle', async () => {
    fakeApi({ 'GET /courses': COURSES })
    const { unmount } = renderRoutes(routes, '/profil', { user: makeUser() })
    const nav = await screen.findByRole('navigation', { name: 'Navigation principale' })
    const profile = within(nav).getByRole('link', { name: 'Profil' })
    expect(within(profile).getByTestId('avatar-initial')).toHaveTextContent('M')
    unmount()

    renderRoutes(routes, '/profil', { user: makeGuest({ avatar: [1, 1, 1, 1, 1, 1] }) })
    const guestNav = await screen.findByRole('navigation', { name: 'Navigation principale' })
    const guestProfile = within(guestNav).getByRole('link', { name: 'Profil' })
    expect(within(guestProfile).queryByTestId('avatar-initial')).toBeNull()
    expect(within(guestProfile).queryByTestId('avatar-art')).toBeNull()
  })

  test('invité : pas de lien vers le créateur, et la page le renvoie au profil', async () => {
    fakeApi({ 'GET /courses': COURSES })
    const { router } = renderRoutes(routes, '/profil/avatar', { user: makeGuest() })
    await waitFor(() => expect(router.state.location.pathname).toBe('/profil'), { timeout: 5000 })
    expect(screen.queryByRole('link', { name: 'Créer mon avatar' })).toBeNull()
  })
})

describe('avatar : créateur', () => {
  test('un onglet par couche ; les flèches passent d’un onglet à l’autre', async () => {
    fakeApi({})
    renderRoutes(routes, '/profil/avatar', { user: makeUser() })
    await screen.findByRole('heading', { level: 1, name: 'Mon avatar' })
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((tab) => tab.getAttribute('aria-label'))).toEqual([
      'Peau',
      'Coiffure',
      'Yeux',
      'Lunettes',
      'Vêtement',
      'Fond',
    ])
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    // Peau : 4 pastilles de couleur
    expect(within(screen.getByRole('tabpanel')).getAllByRole('button')).toHaveLength(4)

    fireEvent.keyDown(tabs[0] as HTMLElement, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Coiffure' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Coiffure' })).toHaveFocus()
    // Coiffure : 8 couleurs, puis 6 formes
    const hair = screen.getByRole('tabpanel')
    expect(within(hair).getByRole('region', { name: 'Couleur des cheveux' })).toBeInTheDocument()
    expect(
      within(within(hair).getByRole('region', { name: 'Couleur des cheveux' })).getAllByRole(
        'button'
      )
    ).toHaveLength(8)
    expect(
      within(within(hair).getByRole('region', { name: 'Coiffure' })).getAllByRole('button')
    ).toHaveLength(6)
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Coiffure' }), { key: 'ArrowLeft' })
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Peau' }), { key: 'ArrowLeft' })
    expect(screen.getByRole('tab', { name: 'Fond' })).toHaveAttribute('aria-selected', 'true')
  })

  test('l’aperçu est vivant (respire, cligne) ; les choix ne bougent pas', async () => {
    fakeApi({})
    renderRoutes(routes, '/profil/avatar', { user: makeUser() })
    await screen.findByRole('heading', { level: 1, name: 'Mon avatar' })
    const preview = screen
      .getAllByTestId('avatar-art')
      .find((art) => art.getAttribute('data-frame') === 'banner')
    expect(preview?.querySelector('.avatar-breathe')).not.toBeNull()
    expect(preview?.querySelector('.avatar-pop')).not.toBeNull()
    expect(preview?.querySelector('.avatar-blink')).not.toBeNull()
    const panel = openTab('Coiffure')
    expect(panel.querySelector('.avatar-breathe')).toBeNull()

    // Yeux rieurs : déjà fermés, pas de clignement
    fireEvent.click(within(openTab('Yeux')).getByRole('button', { name: 'Yeux rieurs' }))
    const after = screen
      .getAllByTestId('avatar-art')
      .find((art) => art.getAttribute('data-frame') === 'banner')
    expect(after?.querySelector('.avatar-blink')).toBeNull()
  })

  test('choisir puis « Terminé » : la liste de numéros part au serveur', async () => {
    const saved = [2, 1, 0, 1, 2, 5, 4, 1, 6]
    const api = fakeApi({
      'GET /courses': COURSES,
      'PUT /account/avatar': () => ({ status: 200, body: { data: makeUser({ avatar: saved }) } }),
    })
    const { router } = renderRoutes(routes, '/profil/avatar', { user: makeUser() })
    await screen.findByRole('heading', { level: 1, name: 'Mon avatar' })

    const hair = openTab('Coiffure')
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
    fireEvent.click(within(openTab('Peau')).getByRole('button', { name: 'Peau brune' }))
    fireEvent.click(within(openTab('Lunettes')).getByRole('button', { name: 'Lunettes rondes' }))
    fireEvent.click(within(openTab('Vêtement')).getByRole('button', { name: 'Chemise en pagne' }))
    fireEvent.click(within(openTab('Fond')).getByRole('button', { name: 'Fond nuit' }))
    fireEvent.click(within(openTab('Coiffure')).getByRole('button', { name: 'Cheveux blonds' }))
    fireEvent.click(within(openTab('Lunettes')).getByRole('button', { name: 'Monture bleue' }))
    fireEvent.click(within(openTab('Vêtement')).getByRole('button', { name: 'Vêtement bleu nuit' }))
    fireEvent.click(screen.getByRole('button', { name: 'Terminé' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/profil'), { timeout: 5000 })
    const put = api.calls.find((call) => call.method === 'PUT')
    expect(put?.path).toBe('/account/avatar')
    expect(put?.body).toEqual({ avatar: saved })
    expect(
      await screen.findByRole('link', { name: 'Modifier mon avatar' }, { timeout: 5000 })
    ).toBeInTheDocument()
  })

  test('fermer : retour au profil sans rien envoyer', async () => {
    const api = fakeApi({ 'GET /courses': COURSES })
    const { router } = renderRoutes(routes, '/profil/avatar', { user: makeUser() })
    await screen.findByRole('heading', { level: 1, name: 'Mon avatar' })
    fireEvent.click(within(openTab('Coiffure')).getByRole('button', { name: 'Locks' }))
    fireEvent.click(screen.getByRole('link', { name: 'Fermer sans enregistrer' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/profil'), { timeout: 5000 })
    expect(api.calls.find((call) => call.method === 'PUT')).toBeUndefined()
  })

  test('le créateur part de l’avatar enregistré ; erreur du serveur affichée', async () => {
    fakeApi({
      'PUT /account/avatar': {
        status: 422,
        body: apiErrors({ field: 'avatar', message: 'Avatar inconnu' }),
      },
    })
    renderRoutes(routes, '/profil/avatar', { user: makeUser({ avatar: [0, 3, 2, 0, 1, 4] }) })
    await screen.findByRole('heading', { level: 1, name: 'Mon avatar' })
    expect(within(openTab('Coiffure')).getByRole('button', { name: 'Locks' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(within(openTab('Yeux')).getByRole('button', { name: 'Grands yeux' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Terminé' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Avatar inconnu')
    expect(screen.getByRole('heading', { level: 1, name: 'Mon avatar' })).toBeInTheDocument()
  })
})
