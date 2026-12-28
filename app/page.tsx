import Store from './storefront'
import stage from '../lib/legacy/scene.html?raw'
import './scene.css'
export const metadata={title:'Block Party · saaj — Kurtis & earrings'}
export default function Home(){
 return <Store page="home" stage={stage}/>
}
