import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { I18nProvider } from './lib/i18n_context.tsx'
import { ThemeProvider } from './lib/theme_context.tsx'
import { AuthProvider } from './lib/auth_context.tsx'
import { routes } from './router.tsx'
import './index.css'

const router = createBrowserRouter(routes)
const root = document.getElementById('root')

if (root) {
  createRoot(root).render(
    <StrictMode>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </StrictMode>
  )
}
