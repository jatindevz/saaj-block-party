import { useRef, useEffect, type ReactNode } from 'react'
import { ChevronRight, X } from 'lucide-react'
import { catalog } from '../../domain/catalog'

export function Flower({ className = '', happy = false }: { className?: string; happy?: boolean }) {
  return (
    <svg viewBox="-62 -62 124 124" className={className + (happy ? ' smile' : '')} aria-hidden="true">
      <path
        d="M0-32C9-72 58-49 31-20C70-33 71 22 32 12C65 36 21 68 14 31C7 74-35 59-21 25C-60 54-73 0-32 1C-72-21-27-62-12-30Q-5-23 0-32Z"
        fill={happy ? '#ff96c9' : 'currentColor'}
        stroke={happy ? '#0a16ab' : 'none'}
        strokeWidth="3.5"
      />
      {happy ? (
        <g stroke="#0913ae" strokeWidth="3.4">
          <circle r="24" fill="#ffd43b" />
          <g fill="#0913ae" stroke="none">
            <ellipse cx="-7" cy="-5" rx="2.6" ry="5.5" />
            <ellipse cx="7" cy="-5" rx="2.6" ry="5.5" />
          </g>
          <path d="M-12 5Q0 21 12 5" strokeLinecap="round" fill="none" />
        </g>
      ) : (
        <circle r="12" fill="var(--middle,#fff9ed)" />
      )}
    </svg>
  )
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    el.querySelector<HTMLInputElement>('.homeSearch input')?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="panel">
        <div className="panelTitle">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Thumb({ id }: { id: string }) {
  return (
    <span className="thumb" style={{ background: catalog[id].tile }}>
      <img alt="" src={'/assets/' + id + '.webp'} />
    </span>
  )
}
export function Breadcrumb({ page, category }: { page: string; category?: string }) {
  return (
    <div className="crumb">
      <a href="/">Home</a>
      <ChevronRight />
      {category && (
        <>
          <a href={'/' + category.toLowerCase()}>{category}</a>
          <ChevronRight />
        </>
      )}
      <span>{page}</span>
    </div>
  )
}
export function Empty({
  title,
  text,
  link = '/shop',
  button = 'Shop all pieces',
}: {
  title: string
  text: string
  link?: string
  button?: string
}) {
  return (
    <section className="empty">
      <Flower happy />
      <h2>{title}</h2>
      <p>{text}</p>
      <a className="primary" href={link}>
        {button}
      </a>
    </section>
  )
}
