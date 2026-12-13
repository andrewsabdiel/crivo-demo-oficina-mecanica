/**
 * Logo da Oficina Serra Alta (fictícia): a linha da serra com o último pico na cor da oficina
 * e a estrada embaixo. As partes claras usam `currentColor`, para servir nos dois temas.
 * `desenhar` traça as linhas na tela de carregamento.
 */
export default function Logo({
  tamanho = 32,
  traco = 3,
  desenhar = false,
  rotulo,
  className,
}: {
  tamanho?: number;
  traco?: number;
  desenhar?: boolean;
  rotulo?: string;
  className?: string;
}) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 64 64"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={rotulo ? "img" : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
      data-desenhar={desenhar || undefined}
    >
      <path data-l="1" d="M6 44 L23 17 L33 31 L41 21 L58 44" stroke="currentColor" strokeWidth={traco} />
      <path data-l="2" d="M33 31 L41 21 L58 44" stroke="var(--acc, #C2410C)" strokeWidth={traco} />
      <path data-l="2" d="M10 52 H30 M36 52 H54" stroke="currentColor" strokeWidth={traco * 0.7} opacity={0.55} />
    </svg>
  );
}
