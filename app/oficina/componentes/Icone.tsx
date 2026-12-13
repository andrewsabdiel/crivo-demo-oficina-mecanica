import type { SVGProps } from "react";

// Ícones de traço da prévia. Sempre decorativos: o texto ao lado (ou o aria-label do botão)
// diz o que é.

export type NomeIcone =
  | "chave" | "busca" | "sol" | "lua" | "auto" | "seta" | "voltar" | "enviar" | "check"
  | "mais" | "fechar" | "patio" | "agenda" | "carro" | "sino" | "telefone" | "relogio"
  | "alerta" | "foto" | "fotoMais" | "video" | "galeria" | "local" | "wifi" | "pessoa";

const desenhos: Record<NomeIcone, React.ReactNode> = {
  chave: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />,
  busca: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  sol: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  lua: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  auto: (<><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" /></>),
  seta: <path d="M5 12h14M13 6l6 6-6 6" />,
  voltar: <path d="M19 12H5M11 6l-6 6 6 6" />,
  enviar: <path d="m22 2-7 20-4-9-9-4zM22 2 11 13" />,
  check: <path d="m5 12 5 5 9-10" />,
  mais: <path d="M12 5v14M5 12h14" />,
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  patio: (<><rect x="3" y="4" width="7" height="16" /><rect x="14" y="4" width="7" height="10" /></>),
  agenda: (<><rect x="3" y="5" width="18" height="16" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  carro: (<><path d="M5 16V11l2-5h10l2 5v5M3 16h18v3H3zM7 19v2M17 19v2" /><circle cx="8" cy="13" r=".8" fill="currentColor" /><circle cx="16" cy="13" r=".8" fill="currentColor" /></>),
  sino: <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />,
  telefone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  relogio: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  alerta: (<><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17v.5" /></>),
  foto: (<><rect x="3" y="6" width="18" height="14" /><circle cx="12" cy="13" r="3.5" /><path d="M8 6l2-3h4l2 3" /></>),
  fotoMais: (<><path d="M13 6h-3L8 9H3v11h18v-8" /><circle cx="12" cy="14.5" r="3.2" /><path d="M18.5 2.5v6M15.5 5.5h6" /></>),
  video: (<><rect x="2" y="6" width="14" height="12" /><path d="m16 10.5 6-3.5v10l-6-3.5" /></>),
  galeria: (<><rect x="3" y="4" width="18" height="16" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>),
  local: (<><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>),
  wifi: <path d="M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M12 19h.01M3 3l18 18" />,
  pessoa: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
};

export default function Icone({
  nome,
  tamanho = 16,
  traco = 2,
  ...resto
}: { nome: NomeIcone; tamanho?: number; traco?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={traco}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...resto}
    >
      {desenhos[nome]}
    </svg>
  );
}
