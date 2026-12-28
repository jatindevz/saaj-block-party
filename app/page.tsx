import Store from '../src/presentation/storefront'
import stage from '../src/presentation/templates/scene.html?raw'
import '../src/presentation/styles/scene.css'
export const metadata = { title: 'Block Party · saaj — Kurtis & earrings' }
export default function Home() {
  return <Store page="home" stage={stage} />
}
