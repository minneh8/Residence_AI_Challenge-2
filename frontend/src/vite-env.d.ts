/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true": usa os dados fictícios (sem backend). Padrão: "false". */
  readonly VITE_USE_MOCK?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
