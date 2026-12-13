/** Seta longa e fina dos links da prévia (desenho 18 × 10). Decorativa. */
export default function SetaLonga({ volta = false, largura = 18 }: { volta?: boolean; largura?: number }) {
  return (
    <svg
      width={largura}
      height={10}
      viewBox="0 0 18 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      aria-hidden="true"
      focusable="false"
    >
      <path d={volta ? "M18 5H2M6 1 2 5l4 4" : "M0 5h16M12 1l4 4-4 4"} />
    </svg>
  );
}
