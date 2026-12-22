/** The Verto mark redrawn as vectors, so it works in one colour on any ground. */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="262 268 500 496" fill="currentColor" className={className} aria-hidden="true">
      <path d="M269 347H440L503 455 478 497 416 391H346L452 570 487 512 512 554 452 656Z" />
      <path d="M512 470 564 556 539 599 487 512Z" />
      <path d="M498 274H755V520L686 465 512 758 460 670 485 628 512 672 673 400 711 430V318H602L633 349 537 512 512 470 578 355Z" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark className="h-8 w-8" />
      <span className="text-[22px] font-extrabold tracking-tight [font-stretch:118%]">Verto</span>
    </span>
  );
}
