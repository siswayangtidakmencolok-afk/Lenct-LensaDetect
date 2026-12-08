/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_INFERENCE_AVAILABLE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
