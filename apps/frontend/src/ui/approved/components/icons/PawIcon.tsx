/** Shared Meow mark; inherits its size and color from the containing control. */
export function PawIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <ellipse cx="5" cy="9" rx="2.3" ry="3" transform="rotate(-25 5 9)" />
      <ellipse cx="9.5" cy="5.5" rx="2.2" ry="3" transform="rotate(-10 9.5 5.5)" />
      <ellipse cx="15" cy="5.5" rx="2.2" ry="3" transform="rotate(10 15 5.5)" />
      <ellipse cx="19.5" cy="9" rx="2.3" ry="3" transform="rotate(25 19.5 9)" />
      <path d="M12 11c-2.2 0-3.1 2-4.9 3.8C5.5 16.4 5.7 19 7.5 20c1.5.8 3-.2 4.5-.2s3 1 4.5.2c1.8-1 2-3.6.4-5.2C15.1 13 14.2 11 12 11Z" />
    </svg>
  )
}
