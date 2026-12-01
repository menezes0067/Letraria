/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL da API. Por padrão usa o proxy do Vite (`/api`). */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
