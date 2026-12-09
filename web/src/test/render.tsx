import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { I18nProvider } from '../lib/i18n_context.tsx'
import { ThemeProvider } from '../lib/theme_context.tsx'

function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>{children}</I18nProvider>
    </ThemeProvider>
  )
}

/** Rendu avec les mêmes fournisseurs que l'app (thème + langue), gardés au rerender. */
export function renderWithProviders(ui: ReactNode) {
  return render(ui, { wrapper: Providers })
}
