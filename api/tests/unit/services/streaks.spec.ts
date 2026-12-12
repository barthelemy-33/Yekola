import { test } from '@japa/runner'
import {
  isValidTimezone,
  localDay,
  previousDay,
  streakAfter,
  timezoneToApply,
  visibleStreak,
} from '#services/streaks'

test.group('Série | jour chez l’élève', () => {
  test('Kinshasa (UTC+1) : minuit local, pas minuit UTC', ({ assert }) => {
    // 22 h 59 UTC = 23 h 59 à Kinshasa ; 23 h 00 UTC = minuit
    assert.equal(localDay(new Date('2026-12-12T22:59:59Z'), 'Africa/Kinshasa'), '2026-12-12')
    assert.equal(localDay(new Date('2026-12-12T23:00:00Z'), 'Africa/Kinshasa'), '2026-12-13')
  })

  test('Lubumbashi (UTC+2) a déjà changé de jour quand Kinshasa non', ({ assert }) => {
    const at = new Date('2026-12-12T22:30:00Z')
    assert.equal(localDay(at, 'Africa/Kinshasa'), '2026-12-12')
    assert.equal(localDay(at, 'Africa/Lubumbashi'), '2026-12-13')
    assert.equal(localDay(at, 'UTC'), '2026-12-12')
  })

  test('changement d’heure (Paris, 29 mars 2026) : le jour reste juste', ({ assert }) => {
    // Avant : UTC+1 ; après 2 h du matin : UTC+2
    assert.equal(localDay(new Date('2026-03-28T22:59:00Z'), 'Europe/Paris'), '2026-03-28')
    assert.equal(localDay(new Date('2026-03-28T23:00:00Z'), 'Europe/Paris'), '2026-03-29')
    assert.equal(localDay(new Date('2026-03-29T21:59:00Z'), 'Europe/Paris'), '2026-03-29')
    assert.equal(localDay(new Date('2026-03-29T22:00:00Z'), 'Europe/Paris'), '2026-03-30')
  })

  test('fuseau inconnu : erreur plutôt qu’un jour faux', ({ assert }) => {
    assert.throws(() => localDay(new Date(), 'Mars/Olympus'))
  })

  test('veille : fin de mois, d’année, année bissextile', ({ assert }) => {
    assert.equal(previousDay('2026-12-13'), '2026-12-12')
    assert.equal(previousDay('2026-03-01'), '2026-02-28')
    assert.equal(previousDay('2028-03-01'), '2028-02-29')
    assert.equal(previousDay('2027-01-01'), '2026-12-31')
    assert.throws(() => previousDay('hier'))
  })

  test('fuseaux acceptés', ({ assert }) => {
    assert.isTrue(isValidTimezone('Africa/Kinshasa'))
    assert.isTrue(isValidTimezone('Africa/Lubumbashi'))
    assert.isTrue(isValidTimezone('UTC'))
    assert.isFalse(isValidTimezone(''))
    assert.isFalse(isValidTimezone('Mars/Olympus'))
  })
})

test.group('Série | jour actif', () => {
  test('premier jour : la série démarre à 1', ({ assert }) => {
    assert.deepEqual(streakAfter({ count: 0, best: 0, lastDay: null }, '2026-12-12'), {
      count: 1,
      best: 1,
      lastDay: '2026-12-12',
      extended: true,
    })
  })

  test('actif hier : +1, et le record suit', ({ assert }) => {
    assert.deepEqual(streakAfter({ count: 4, best: 4, lastDay: '2026-12-11' }, '2026-12-12'), {
      count: 5,
      best: 5,
      lastDay: '2026-12-12',
      extended: true,
    })
  })

  test('déjà actif aujourd’hui : rien ne change', ({ assert }) => {
    const state = { count: 3, best: 9, lastDay: '2026-12-12' }
    assert.deepEqual(streakAfter(state, '2026-12-12'), { ...state, extended: false })
  })

  test('un jour manqué : la série repart à 1, le record reste', ({ assert }) => {
    assert.deepEqual(streakAfter({ count: 6, best: 8, lastDay: '2026-12-10' }, '2026-12-12'), {
      count: 1,
      best: 8,
      lastDay: '2026-12-12',
      extended: true,
    })
  })

  test('jour plus ancien que le dernier (fuseau changé vers l’ouest) : rien', ({ assert }) => {
    const state = { count: 2, best: 2, lastDay: '2026-12-13' }
    assert.deepEqual(streakAfter(state, '2026-12-12'), { ...state, extended: false })
  })
})

test.group('Série | affichage', () => {
  test('active aujourd’hui ou hier : affichée ; avant : 0 (record gardé)', ({ assert }) => {
    const today = '2026-12-12'
    assert.deepEqual(visibleStreak({ count: 3, best: 5, lastDay: '2026-12-12' }, today), {
      count: 3,
      best: 5,
      doneToday: true,
    })
    assert.deepEqual(visibleStreak({ count: 3, best: 5, lastDay: '2026-12-11' }, today), {
      count: 3,
      best: 5,
      doneToday: false,
    })
    assert.deepEqual(visibleStreak({ count: 3, best: 5, lastDay: '2026-12-10' }, today), {
      count: 0,
      best: 5,
      doneToday: false,
    })
    assert.deepEqual(visibleStreak({ count: 0, best: 0, lastDay: null }, today), {
      count: 0,
      best: 0,
      doneToday: false,
    })
  })

  test('dernier jour « demain » (fuseau changé) : compte comme aujourd’hui', ({ assert }) => {
    assert.deepEqual(visibleStreak({ count: 2, best: 2, lastDay: '2026-12-13' }, '2026-12-12'), {
      count: 2,
      best: 2,
      doneToday: true,
    })
  })
})

test.group('Série | changement de fuseau', () => {
  const now = new Date('2026-12-12T12:00:00Z')
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000)

  test('rien demandé, ou le même fuseau : on garde', ({ assert }) => {
    const current = { timezone: 'Africa/Kinshasa', changedAt: null }
    assert.isNull(timezoneToApply(current, undefined, now))
    assert.isNull(timezoneToApply(current, 'Africa/Kinshasa', now))
  })

  test('jamais changé : appliqué', ({ assert }) => {
    const current = { timezone: 'Africa/Kinshasa', changedAt: null }
    assert.equal(timezoneToApply(current, 'Africa/Lubumbashi', now), 'Africa/Lubumbashi')
  })

  test('un changement par 24 h au plus', ({ assert }) => {
    const recent = { timezone: 'Africa/Kinshasa', changedAt: hoursAgo(23.9) }
    assert.isNull(timezoneToApply(recent, 'Africa/Lubumbashi', now))
    const old = { timezone: 'Africa/Kinshasa', changedAt: hoursAgo(24) }
    assert.equal(timezoneToApply(old, 'Africa/Lubumbashi', now), 'Africa/Lubumbashi')
  })
})
