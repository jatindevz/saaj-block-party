import type { Metadata } from 'next'
import '../src/presentation/styles/globals.css'
export const metadata: Metadata = {
  title: 'saaj — Kurtis & earrings',
  description:
    'Explore Block Party, a collection of printed kurtis and statement earrings. Find your fit and style a look with Saaj.',
  icons: { icon: '/assets/flower.svg' },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  )
}
