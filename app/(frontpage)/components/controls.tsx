import type { ComponentProps, ReactNode } from 'react'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'icon' | 'link'
}

const variants = {
  primary: 'bg-gold text-ink enabled:hover:bg-gold-hover',
  secondary: [
    'border border-[#cbc7ff66] bg-white/5 text-foreground',
    'enabled:hover:border-accent enabled:hover:bg-[#363359] enabled:hover:text-bright',
    'aria-pressed:border-gold aria-pressed:text-gold',
  ].join(' '),
  icon: 'size-[38px] shrink-0 border border-white/12 bg-surface text-[#e4e5f5] hover:border-accent/50 hover:bg-[#353350] hover:text-white pointer-coarse:size-10',
  link: 'gap-1.5 text-[15px] text-bright hover:text-white font-extrabold min-h-[38px]',
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const action = variant === 'primary' || variant === 'secondary'

  return (
    <button
      disabled
      type="button"
      className={[
        'inline-flex items-center justify-center whitespace-nowrap',
        'enabled:active:translate-y-px',
        variants[variant],
        action
          ? 'min-h-[46px] gap-2 px-3.5 text-[15px] font-black md:gap-3 md:px-[23px] md:text-base'
          : '',
        className,
      ].join(' ')}
      {...props}
    />
  )
}

export function SectionHeading({
  title,
  icon,
  children,
}: {
  title: string
  icon: string
  children: ReactNode
}) {
  return (
    <div className="mb-3.5 flex items-center justify-between gap-2 md:mb-[18px] md:gap-5">
      <h2 className="flex items-center gap-2 text-[19px] leading-[1.2] font-black tracking-[-.03em] xs:text-[22px] md:gap-3 md:text-[clamp(25px,1.95vw,30px)]">
        <i
          className={`fa-solid fa-${icon} text-[22px] text-accent md:text-2xl`}
          aria-hidden="true"
        />
        {title}
      </h2>

      {children}
    </div>
  )
}

export const container = 'mx-auto w-[90%] md:w-[91%] nav:w-[calc(100%-3.5rem)]'
