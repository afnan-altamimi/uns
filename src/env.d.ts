interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_ALLOW_INDEXING?: string;
  readonly PUBLIC_MAP_STYLE_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
declare module '*?url' {
  const url: string;
  export default url;
}
