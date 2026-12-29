import { fileURLToPath } from 'node:url'

// Vinext handles the original Worker build. Only the native Next.js build
// uses these adapters, including during local production checks.
const vercel = process.env.SAAJ_BUILD === 'vercel'
export default vercel
  ? {
      env: {
        NEXT_PUBLIC_SAAJ_ACCOUNTS: 'https://saaj-block-party.shivam-3127.chatgpt.site',
      },
      webpack(config, { webpack }) {
        config.module.rules.push({ test: /\.html$/, resourceQuery: /raw/, type: 'asset/source' })
        config.plugins.push(
          new webpack.NormalModuleReplacementPlugin(
            /\/auth\/customer-session$/,
            fileURLToPath(new URL('./src/infrastructure/auth/guest-session.ts', import.meta.url)),
          ),
        )
        return config
      },
    }
  : {}
