/**
 * Endereço do site da Crivo. Os links "voltar" e "agendar" desta demonstração levam para lá.
 * Para apontar para outro endereço (ex.: a landing rodando no computador), defina NEXT_PUBLIC_CRIVO_URL.
 */
export const SITE_CRIVO = (process.env.NEXT_PUBLIC_CRIVO_URL?.trim() || "https://crivosistemas.com.br").replace(/\/+$/, "");

export type AncoraCrivo = "projetos" | "servicos" | "agendar";

export const linkCrivo = (ancora: AncoraCrivo) => `${SITE_CRIVO}/#${ancora}`;
