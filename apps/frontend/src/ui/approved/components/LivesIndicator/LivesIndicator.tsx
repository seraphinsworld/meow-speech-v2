type Props = { remaining: number; total?: number }

export function LivesIndicator({ remaining, total = 3 }: Props) {
  return (
    <div className="te-lives" role="img" aria-label={`${remaining} vie${remaining === 1 ? '' : 's'} restante${remaining === 1 ? '' : 's'} sur ${total}`}>
      {Array.from({ length: total }, (_, index) => {
        const active = index < remaining
        return (
          <svg key={index} className={active ? 'te-heart is-active' : 'te-heart'} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 5.9l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.3 1-1a5.5 5.5 0 0 0 0-7.8Z" />
          </svg>
        )
      })}
    </div>
  )
}
