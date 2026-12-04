import { useRef, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import type { PageId } from './types'
import { ThemeProvider, useThemeContext } from './hooks/ThemeContext'
import { useMotionPresets } from './lib/motion'
import { Sidebar, PAGE_LABELS } from './components/Sidebar'
import { ToastProvider } from './components/Toast'
import { PageHeader } from './components/PageHeader'
import { Placeholder } from './components/Placeholder'
import { AmbientProvider } from './components/ui/AmbientBackground'
import { InicioPage } from './pages/InicioPage'
import { CalendarioPage } from './pages/CalendarioPage'
import { MateriasPage } from './pages/MateriasPage'
import { MateriaDetalhePage } from './pages/MateriaDetalhePage'
import { DesempenhoPage } from './pages/DesempenhoPage'
import { ConfiguracoesPage } from './pages/ConfiguracoesPage'
import { ResumosPage } from './pages/ResumosPage'
import { ExerciciosPage } from './pages/ExerciciosPage'

const EM_CONSTRUCAO: PageId[] = ['ajuda']

function Layout() {
  const location = useLocation()
  const { pageTransition } = useMotionPresets()
  // Anima só quando muda a seção (1º segmento). Assim, de /materias para
  // /materias/:id a página não pisca: quem "voa" é a sigla e o nome da matéria.
  // Links de outras seções (ex.: ranking do Desempenho) pedem o mesmo com
  // `state.transicaoCompartilhada`: a chave anterior é mantida.
  const ultimaSecao = useRef('')
  const compartilhada = (location.state as { transicaoCompartilhada?: boolean } | null)?.transicaoCompartilhada
  const secao = compartilhada && ultimaSecao.current ? ultimaSecao.current : location.pathname.split('/')[1] || 'inicio'
  ultimaSecao.current = secao

  return (
    <AmbientProvider>
      <div className="relative isolate flex h-full gap-3 overflow-hidden p-3 text-slate-900 dark:text-slate-100">
        <Sidebar />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={secao}
            variants={pageTransition}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex min-w-0 flex-1 flex-col"
          >
            {/* `location` fixo: a página que está saindo continua mostrando a rota antiga. */}
            <Routes location={location}>
              <Route index element={<InicioPage />} />
              <Route path="inicio" element={<Navigate to="/" replace />} />
              <Route path="calendario" element={<CalendarioPage />} />
              <Route path="materias" element={<MateriasPage />} />
              <Route path="materias/:id" element={<MateriaDetalhePage />} />
              <Route path="resumos" element={<ResumosPage />} />
              <Route path="exercicios" element={<ExerciciosPage />} />
              <Route path="desempenho" element={<DesempenhoPage />} />
              <Route path="configuracoes" element={<ConfiguracoesPage />} />
              {EM_CONSTRUCAO.map((p) => (
                <Route key={p} path={p} element={<EmConstrucao page={p} />} />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </div>
    </AmbientProvider>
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

/**
 * "user": respeita o "reduzir movimento" do sistema também nas animações de layout.
 * "always": o usuário ligou "Reduzir animações" nas Configurações.
 */
function Movimento({ children }: { children: ReactNode }) {
  const { reduzirAnimacoes } = useThemeContext()
  return <MotionConfig reducedMotion={reduzirAnimacoes ? 'always' : 'user'}>{children}</MotionConfig>
}

export default function App() {
  return (
    <ThemeProvider>
      <Movimento>
        <ToastProvider>
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Layout />
          </BrowserRouter>
        </ToastProvider>
      </Movimento>
    </ThemeProvider>
  )
}
