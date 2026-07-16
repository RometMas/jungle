/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly MPD_ANALYTICS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.mp3' {
  const src: string;
  export default src;
}
