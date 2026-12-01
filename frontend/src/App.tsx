import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import type { PageId } from './types'
import { ThemeProvider } from './hooks/ThemeContext'
import { Sidebar, PAGE_LABELS } from './components/Sidebar'
import { ToastProvider } from './components/Toast'
import { PageHeader } from './components/PageHeader'
import { Placeholder } from './components/Placeholder'
import { InicioPage } from './pages/InicioPage'
import { CalendarioPage } from './pages/CalendarioPage'
import { MateriasPage } from './pages/MateriasPage'
import { MateriaDetalhePage } from './pages/MateriaDetalhePage'

const EM_CONSTRUCAO: PageId[] = ['resumos', 'exercicios', 'desempenho', 'configuracoes', 'ajuda']

function Layout() {
  return (
    <div className="flex h-full overflow-hidden bg-slate-100 text-slate-900 transition-colors duration-200 dark:bg-slate-900 dark:text-slate-100">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  )
}

function EmConstrucao({ page }: { page: PageId }) {
  return (
    <>
      <PageHeader title={PAGE_LABELS[page]} />
      <div className="min-h-0 flex-1 px-6 pb-6">
        <Placeholder title="Em construção" />
      </div>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<InicioPage />} />
              <Route path="inicio" element={<Navigate to="/" replace />} />
              <Route path="calendario" element={<CalendarioPage />} />
              <Route path="materias" element={<MateriasPage />} />
              <Route path="materias/:id" element={<MateriaDetalhePage />} />
              {EM_CONSTRUCAO.map((p) => (
                <Route key={p} path={p} element={<EmConstrucao page={p} />} />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  )
}
