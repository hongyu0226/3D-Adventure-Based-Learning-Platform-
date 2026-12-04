import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// 僅在正式建置輸出 CSP。Vite 開發模式需要 React Fast Refresh 的內嵌初始化程式，
// 因此不能在 dev server 的 index.html 使用嚴格的 script-src 'self'。
const productionCspPlugin = {
  name: 'learniverse-production-csp',
  apply: 'build' as const,
  transformIndexHtml(html: string) {
    const csp = "default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; media-src 'self' blob: data:; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; upgrade-insecure-requests";
    if (html.includes('http-equiv=\"Content-Security-Policy\"')) return html;
    return html.replace('</head>', `    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n  </head>`);
  },
};

// Vite 建置與開發伺服器設定
export default defineConfig(({ mode }) => {
  // loadEnv 讀取 CI 注入的環境變數，不需要在設定檔中直接引用 Node.js process。
  const env = loadEnv(mode, '.', ['VITE_BASE_PATH', 'GITHUB_REPOSITORY', 'GITHUB_ACTIONS']);
  const repositoryName = env.GITHUB_REPOSITORY?.split('/')[1];
  const defaultPagesBase = env.GITHUB_ACTIONS === 'true' && repositoryName && !repositoryName.endsWith('.github.io')
    ? `/${repositoryName}/`
    : '/';
  const pagesBase = env.VITE_BASE_PATH || defaultPagesBase;

  return {
    plugins: [react(), tailwindcss(), productionCspPlugin],
    // GitHub Pages 專案網站必須使用 /<repo>/；workflow 會注入正確路徑。
    // 自訂網域或 user.github.io 根網站可透過 VITE_BASE_PATH=/ 覆寫。
    base: pagesBase,
    build: {
      target: 'esnext',
      chunkSizeWarningLimit: 1800,
    },
  };
});
