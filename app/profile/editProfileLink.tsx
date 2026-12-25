import Link from 'next/link'

export function ProfileActions({ onEdit }: { onEdit: () => void }) {
  return (
    <div className="flex justify-end gap-2 text-[13px] font-extrabold">
      <Link
        href="/profile/settings"
        className="inline-flex min-h-9 items-center gap-2 border border-current px-3 hover:underline"
      >
        <i aria-hidden className="fa-solid fa-pen text-xs" />
        Edit profile
      </Link>
      <button
        onClick={onEdit}
        className="inline-flex min-h-9 items-center gap-2 bg-[var(--ink)] px-3 text-[var(--paper)] hover:brightness-110"
      >
        <i aria-hidden className="fa-solid fa-paintbrush text-xs" />
        Edit theme
      </button>
    </div>
  )
}
