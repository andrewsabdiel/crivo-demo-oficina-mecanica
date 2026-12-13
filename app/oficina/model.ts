// Oficina Serra Alta — dados fictícios e regras da demonstração.
// TypeScript "apagável" (sem enum, sem React, imports com extensão): os testes em
// scripts/oficina-model.test.mjs importam este arquivo direto no Node.

export type PessoaId =
  | "carla" | "arlindo" | "paulo" | "fernanda" | "roberto" | "luciano" | "diego" | "marina"
  | "juliana" | "sandra" | "gustavo" | "patricia" | "eduardo" | "camila" | "valdir" | "bruna"
  | "henrique" | "lucia" | "marcio" | "rafael" | "joel" | "tiago";

export type MecanicoId = "rafael" | "joel" | "tiago";

/** Nome completo e arquivo do retrato (public/imagens/oficina/retratos/<arquivo>.webp). */
export const pessoas: Record<PessoaId, { nome: string; arquivo: string }> = {
  carla: { nome: "Carla Mendes", arquivo: "carla-mendes" },
  arlindo: { nome: "Arlindo Costa", arquivo: "arlindo-costa" },
  paulo: { nome: "Paulo Henrique", arquivo: "paulo-henrique" },
  fernanda: { nome: "Fernanda Lima", arquivo: "fernanda-lima" },
  roberto: { nome: "Roberto Silva", arquivo: "roberto-silva" },
  luciano: { nome: "Luciano Vieira", arquivo: "luciano-vieira" },
  diego: { nome: "Diego Martins", arquivo: "diego-martins" },
  marina: { nome: "Marina Souza", arquivo: "marina-souza" },
  juliana: { nome: "Juliana Rocha", arquivo: "juliana-rocha" },
  sandra: { nome: "Sandra Bitencourt", arquivo: "sandra-bitencourt" },
  gustavo: { nome: "Gustavo Zanette", arquivo: "gustavo-zanette" },
  patricia: { nome: "Patrícia Hoffmann", arquivo: "patricia-hoffmann" },
  eduardo: { nome: "Eduardo Pacheco", arquivo: "eduardo-pacheco" },
  camila: { nome: "Camila Rosso", arquivo: "camila-rosso" },
  valdir: { nome: "Valdir Machado", arquivo: "valdir-machado" },
  bruna: { nome: "Bruna Felisberto", arquivo: "bruna-felisberto" },
  henrique: { nome: "Henrique Dal Pont", arquivo: "henrique-dal-pont" },
  lucia: { nome: "Lúcia Steiner", arquivo: "lucia-steiner" },
  marcio: { nome: "Márcio Pereira", arquivo: "marcio-pereira" },
  rafael: { nome: "Rafael", arquivo: "rafael" },
  joel: { nome: "Joel", arquivo: "joel" },
  tiago: { nome: "Tiago", arquivo: "tiago" },
};

export const mecanicos: MecanicoId[] = ["rafael", "joel", "tiago"];

/** Cores de estado (as mesmas da prévia). */
export const cores = {
  recebido: "#8b95a5",
  diagnostico: "#3b82f6",
  aguardando: "#e8930c",
  servico: "#8b5cf6",
  pronto: "#22a55a",
  vencido: "#e5484d",
} as const;

export function brl(valor: number): string {
  return "R$ " + valor.toLocaleString("pt-BR");
}

/** Minúsculas, sem acento e só letras e números: "Patrícia H." → "patriciah". */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

// ---------------------------------------------------------------------------
// Orçamento do Gol (ordem de serviço nº 1043)

export type Quando = "agora" | "depois";
export type ItemId = "n1" | "n2" | "n3" | "r1" | "r2";

export type ItemOrcamento = {
  id: ItemId;
  nome: string;
  /** Motivo curto, para o balcão. */
  porque: string;
  /** Motivo explicado ao cliente, no celular dele. */
  porqueCliente: string;
  tipo: string;
  valor: number;
};

export const itensOrcamento: ItemOrcamento[] = [
  { id: "n1", nome: "Pastilhas de freio dianteiras", porque: "No limite; o disco ainda está bom", porqueCliente: "Estão no limite. Se passar disso, o disco começa a riscar.", tipo: "Peça", valor: 189 },
  { id: "n2", nome: "Mão de obra do freio", porque: "Troca e limpeza do conjunto", porqueCliente: "Troca das pastilhas e limpeza do conjunto.", tipo: "Serviço", valor: 120 },
  { id: "n3", nome: "Troca do fluido de freio", porque: "Vencido há um ano", porqueCliente: "Vencido há um ano. É o que deixa o pedal mais baixo.", tipo: "Peça e serviço", valor: 95 },
  { id: "r1", nome: "Alinhamento e balanceamento", porque: "Pneu dianteiro gastando por dentro", porqueCliente: "O pneu dianteiro está gastando mais por dentro.", tipo: "Serviço", valor: 90 },
  { id: "r2", nome: "Palhetas do limpador", porque: "Ressecadas", porqueCliente: "Ressecadas. Vale trocar antes da chuva.", tipo: "Peça", valor: 68 },
];

export type Escolhas = Record<ItemId, Quando>;

export const escolhasIniciais: Escolhas = { n1: "agora", n2: "agora", n3: "agora", r1: "depois", r2: "depois" };

export function totais(escolhas: Escolhas) {
  const soma = (q: Quando) => itensOrcamento.filter((i) => escolhas[i.id] === q).reduce((s, i) => s + i.valor, 0);
  const agora = soma("agora");
  const depois = soma("depois");
  return { agora, depois, tudo: agora + depois };
}

/** Texto que o balcão manda pelo WhatsApp. Nunca promete envio automático. */
export function mensagemOrcamento(escolhas: Escolhas): string {
  const { agora, depois } = totais(escolhas);
  return (
    "Oi, Paulo! Aqui é da Oficina Serra Alta. O orçamento do seu Gol (QHT3B21) está pronto: " +
    brl(agora) +
    " no que é necessário agora" +
    (depois ? ", e " + brl(depois) + " em itens que podem esperar" : "") +
    ". Veja os detalhes e aprove por aqui: serraalta.exemplo/o/1043"
  );
}

/**
 * Nomes de itens em minúsculas, separados por vírgula ("alinhamento e balanceamento, palhetas
 * do limpador"). Vírgula e não "e", porque alguns nomes já têm "e" dentro.
 */
export function listaItens(nomes: string[]): string {
  return nomes.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join(", ");
}

export type Aprovacao = {
  itens: ItemId[];
  total: number;
  adiados: ItemId[];
  hora: string;
};

export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

/** O cliente marca no celular o que aprova; o resto vira lembrete. */
export function aprovar(marcados: ItemId[], hora = "09:47"): Resultado<Aprovacao> {
  const validos = itensOrcamento.filter((i) => marcados.includes(i.id));
  if (validos.length === 0) return { ok: false, erro: "Marque pelo menos um item para aprovar." };
  return {
    ok: true,
    valor: {
      itens: validos.map((i) => i.id),
      total: validos.reduce((s, i) => s + i.valor, 0),
      adiados: itensOrcamento.filter((i) => !marcados.includes(i.id)).map((i) => i.id),
      hora,
    },
  };
}

export function nomesItens(ids: ItemId[]): string[] {
  return itensOrcamento.filter((i) => ids.includes(i.id)).map((i) => i.nome);
}

// ---------------------------------------------------------------------------
// Estado compartilhado da demonstração

export type Tela = "patio" | "os" | "enviado" | "agenda" | "veiculos" | "historico" | "lembretes";
export type EtapaGol = "diagnostico" | "aguardando" | "servico" | "pronto";

/** Foto ou vídeo que o balcão juntou ao diagnóstico do Gol. Fica só no navegador, nesta visita. */
export type MidiaGol = { id: string; tipo: "foto" | "video"; url: string; nome: string };

export type EstadoDemo = {
  tela: Tela;
  escolhas: Escolhas;
  /** Hora do envio do orçamento, ou null antes de enviar. */
  enviadoEm: string | null;
  /** No envio, o balcão pediu lembrete para o que o cliente deixar para depois. */
  lembrarAdiados: boolean;
  aprovacao: Aprovacao | null;
  /** Hora em que o balcão marcou o Gol como pronto, ou null. */
  prontoEm: string | null;
  /** Lembretes marcados como avisados. */
  avisados: string[];
  /** Lembrete escolhido na tela de Lembretes. */
  lembreteAberto: string;
  /** Pedido da Patrícia confirmado na agenda. */
  patriciaConfirmada: boolean;
  /** Fotos e vídeos adicionados ao diagnóstico do Gol pelo Pátio. */
  midiasGol: MidiaGol[];
};

export function estadoInicial(): EstadoDemo {
  return {
    tela: "patio",
    escolhas: { ...escolhasIniciais },
    enviadoEm: null,
    lembrarAdiados: true,
    aprovacao: null,
    prontoEm: null,
    avisados: [],
    lembreteAberto: "juliana",
    patriciaConfirmada: false,
    midiasGol: [],
  };
}

type EstadoGol = Pick<EstadoDemo, "enviadoEm" | "aprovacao" | "prontoEm">;

export function etapaDoGol(estado: EstadoGol): EtapaGol {
  if (estado.aprovacao && estado.prontoEm) return "pronto";
  if (estado.aprovacao) return "servico";
  if (estado.enviadoEm) return "aguardando";
  return "diagnostico";
}

// ---------------------------------------------------------------------------
// Pátio

export type CarroPatio = {
  placa: string;
  modelo: string;
  pessoa: PessoaId;
  servico: string;
  tempo: string;
  mec: MecanicoId | null;
  alerta?: string;
  destaque?: boolean;
};

export type ColunaPatio = { id: "recebido" | EtapaGol; nome: string; cor: string; carros: CarroPatio[] };

/** O quadro do pátio. O Gol muda de coluna conforme o orçamento anda. */
export function colunasPatio(estado: EstadoGol): ColunaPatio[] {
  const etapa = etapaDoGol(estado);
  const gol: CarroPatio = {
    placa: "QHT3B21",
    modelo: "Gol 1.0 · 2015",
    pessoa: "paulo",
    servico: etapa === "servico" || etapa === "pronto" ? "troca das pastilhas" : "barulho ao frear",
    tempo:
      etapa === "pronto"
        ? "pronto às " + (estado.prontoEm ?? "")
        : etapa === "servico"
        ? "aprovado às " + (estado.aprovacao?.hora ?? "")
        : etapa === "aguardando"
          ? "enviado às " + (estado.enviadoEm ?? "")
          : "orçamento R$ 404",
    mec: "rafael",
    destaque: true,
  };
  const colunas: ColunaPatio[] = [
    { id: "recebido", nome: "Recebido", cor: cores.recebido, carros: [
      { placa: "RKD4E12", modelo: "Onix 1.0 · 2019", pessoa: "carla", servico: "barulho na suspensão", tempo: "chegou 08:10", mec: null },
      { placa: "MHQ2C77", modelo: "Uno Way · 2012", pessoa: "arlindo", servico: "revisão de 60 mil km", tempo: "chegou 08:40", mec: "joel" },
    ] },
    { id: "diagnostico", nome: "Diagnóstico", cor: cores.diagnostico, carros: [
      { placa: "QIA7F04", modelo: "HB20 1.6 · 2018", pessoa: "fernanda", servico: "luz da injeção acesa", tempo: "há 40 min", mec: "tiago" },
    ] },
    { id: "aguardando", nome: "Aguardando aprovação", cor: cores.aguardando, carros: [
      { placa: "PKM9A33", modelo: "Corolla 2.0 · 2017", pessoa: "roberto", servico: "suspensão · R$ 1.240", tempo: "enviado há 26 h", mec: "rafael", alerta: "Sem resposta" },
      { placa: "RAB2D58", modelo: "Saveiro 1.6 · 2020", pessoa: "luciano", servico: "correia dentada · R$ 680", tempo: "enviado há 3 h", mec: "joel" },
    ] },
    { id: "servico", nome: "Em serviço", cor: cores.servico, carros: [
      { placa: "RHX1G90", modelo: "Strada 1.3 · 2021", pessoa: "diego", servico: "troca de embreagem", tempo: "desde ontem", mec: "tiago", alerta: "Peça atrasada" },
      { placa: "OKZ8H21", modelo: "Fox 1.6 · 2014", pessoa: "marina", servico: "óleo e filtros", tempo: "previsão 11:00", mec: "joel" },
    ] },
    { id: "pronto", nome: "Pronto", cor: cores.pronto, carros: [
      { placa: "QJS5C16", modelo: "Kwid 1.0 · 2020", pessoa: "juliana", servico: "alinhamento", tempo: "pronto às 08:55", mec: "rafael", alerta: "Cliente não avisada" },
    ] },
  ];
  const destino = colunas.find((c) => c.id === etapa);
  destino?.carros.unshift(gol);
  return colunas;
}

// ---------------------------------------------------------------------------
// Veículos

export type FiltroVeiculo = "todos" | "oficina" | "hoje" | "lembrete" | "sumido";

export type Veiculo = {
  placa: string;
  modelo: string;
  detalhe: string;
  pessoa: PessoaId;
  status: string;
  cor: string;
  visita: string;
  proximo: string;
  grupo: Exclude<FiltroVeiculo, "todos">;
};

const marcado = "var(--mt)";
const lembrete = "var(--acc)";

export const veiculos: Veiculo[] = [
  { placa: "QHT3B21", modelo: "Gol 1.0 · 2015", detalhe: "Prata · 98.420 km", pessoa: "paulo", status: "Diagnóstico", cor: cores.diagnostico, visita: "Na oficina desde 07:52", proximo: "Orçamento de R$ 404 pronto", grupo: "oficina" },
  { placa: "PKM9A33", modelo: "Corolla 2.0 · 2017", detalhe: "Preto · 121.300 km", pessoa: "roberto", status: "Aguardando", cor: cores.aguardando, visita: "Na oficina desde ontem", proximo: "Orçamento sem resposta há 26 h", grupo: "oficina" },
  { placa: "RHX1G90", modelo: "Strada 1.3 · 2021", detalhe: "Branca · 64.800 km", pessoa: "diego", status: "Em serviço", cor: cores.servico, visita: "Na oficina desde ontem", proximo: "Esperando o kit de embreagem", grupo: "oficina" },
  { placa: "QJS5C16", modelo: "Kwid 1.0 · 2020", detalhe: "Vermelho · 41.250 km", pessoa: "juliana", status: "Pronto", cor: cores.pronto, visita: "Pronto às 08:55", proximo: "Cliente ainda não avisada", grupo: "oficina" },
  { placa: "RKD4E12", modelo: "Onix 1.0 · 2019", detalhe: "Cinza · 72.900 km", pessoa: "carla", status: "Recebido", cor: cores.recebido, visita: "Chegou às 08:10", proximo: "Esperando um mecânico", grupo: "oficina" },
  { placa: "MHQ2C77", modelo: "Uno Way · 2012", detalhe: "Azul · 59.700 km", pessoa: "arlindo", status: "Recebido", cor: cores.recebido, visita: "Chegou às 08:40", proximo: "Revisão de 60 mil km às 11:00", grupo: "oficina" },
  { placa: "QIA7F04", modelo: "HB20 1.6 · 2018", detalhe: "Branco · 88.100 km", pessoa: "fernanda", status: "Diagnóstico", cor: cores.diagnostico, visita: "Chegou às 09:00", proximo: "Luz da injeção acesa", grupo: "oficina" },
  { placa: "RAB2D58", modelo: "Saveiro 1.6 · 2020", detalhe: "Prata · 97.400 km", pessoa: "luciano", status: "Aguardando", cor: cores.aguardando, visita: "Na oficina desde 07:30", proximo: "Correia dentada · R$ 680", grupo: "oficina" },
  { placa: "OKZ8H21", modelo: "Fox 1.6 · 2014", detalhe: "Preto · 132.500 km", pessoa: "marina", status: "Em serviço", cor: cores.servico, visita: "Na oficina desde 08:00", proximo: "Óleo e filtros · pronto às 11:00", grupo: "oficina" },
  { placa: "QGT6H34", modelo: "Renegade 1.8 · 2019", detalhe: "Verde · 39.800 km", pessoa: "gustavo", status: "Agendado", cor: marcado, visita: "Hoje, 13:30, com o Rafael", proximo: "Revisão de 40 mil km", grupo: "hoje" },
  { placa: "MLB8C02", modelo: "Sandero 1.6 · 2016", detalhe: "Prata · 112.700 km", pessoa: "patricia", status: "A confirmar", cor: cores.aguardando, visita: "Pediu hoje, 14:00", proximo: "Freios · confirmar horário", grupo: "hoje" },
  { placa: "QWE2J71", modelo: "S10 2.8 · 2016", detalhe: "Branca · 186.200 km", pessoa: "eduardo", status: "Agendado", cor: marcado, visita: "Hoje, 15:00, com o Tiago", proximo: "Revisão e freios", grupo: "hoje" },
  { placa: "RFA3D19", modelo: "Onix Plus 1.0 · 2022", detalhe: "Azul · 28.400 km", pessoa: "camila", status: "Agendado", cor: marcado, visita: "Hoje, 16:00, com o Rafael", proximo: "Troca de óleo", grupo: "hoje" },
  { placa: "MJK4E88", modelo: "Palio 1.0 · 2010", detalhe: "Prata · 154.300 km", pessoa: "valdir", status: "Revisão vencida", cor: cores.vencido, visita: "Última visita: nov/2025", proximo: "Revisão anual venceu há 20 dias", grupo: "lembrete" },
  { placa: "QTR7B45", modelo: "Argo 1.3 · 2020", detalhe: "Cinza · 67.900 km", pessoa: "bruna", status: "Lembrete", cor: lembrete, visita: "Última visita: jun/2026", proximo: "Troca de óleo em 9 dias", grupo: "lembrete" },
  { placa: "PLX1F66", modelo: "Civic 2.0 · 2018", detalhe: "Grafite · 94.600 km", pessoa: "henrique", status: "Lembrete", cor: lembrete, visita: "Última visita: out/2026", proximo: "Alinhamento recomendado", grupo: "lembrete" },
  { placa: "MCE5A12", modelo: "Corsa 1.4 · 2011", detalhe: "Bege · 168.900 km", pessoa: "lucia", status: "Lembrete", cor: lembrete, visita: "Última visita: jan/2026", proximo: "Revisão anual em 30 dias", grupo: "lembrete" },
  { placa: "RGD8K90", modelo: "T-Cross 1.0 · 2021", detalhe: "Branco · 51.200 km", pessoa: "sandra", status: "Sem visita", cor: marcado, visita: "Última visita: abr/2026", proximo: "Sem visita há 8 meses", grupo: "sumido" },
];

export const filtrosVeiculo: { id: FiltroVeiculo; nome: string }[] = [
  { id: "todos", nome: "Todos" },
  { id: "oficina", nome: "Na oficina agora" },
  { id: "hoje", nome: "Agendados hoje" },
  { id: "lembrete", nome: "Lembrete em 30 dias" },
  { id: "sumido", nome: "Sem visita há 6 meses" },
];

/** Busca por placa, modelo ou dono, sem diferenciar acento, maiúscula ou pontuação. */
export function buscarVeiculos(lista: Veiculo[], busca: string, filtro: FiltroVeiculo): Veiculo[] {
  const q = normalizar(busca);
  return lista.filter(
    (v) =>
      (filtro === "todos" || v.grupo === filtro) &&
      (!q || normalizar(v.placa + v.modelo + pessoas[v.pessoa].nome).includes(q)),
  );
}

export function contarPorFiltro(lista: Veiculo[], filtro: FiltroVeiculo): number {
  return filtro === "todos" ? lista.length : lista.filter((v) => v.grupo === filtro).length;
}

// ---------------------------------------------------------------------------
// Lembretes

export type GrupoLembrete = "hoje" | "semana" | "depois";

export type Lembrete = {
  id: PessoaId;
  grupo: GrupoLembrete;
  carro: string;
  motivo: string;
  tipo: string;
  cor: string;
  quando: string;
  fone: string;
  msg: string;
};

export const lembretesBase: Lembrete[] = [
  { id: "juliana", grupo: "hoje", carro: "Kwid · QJS5C16", motivo: "O Kwid está pronto desde 08:55 e ela ainda não sabe.", tipo: "Carro pronto", cor: cores.pronto, quando: "desde 08:55", fone: "(48) 9 9••• 7781",
    msg: "Oi, Juliana! Aqui é da Oficina Serra Alta. Seu Kwid (QJS5C16) está pronto, com o alinhamento feito. Pode buscar hoje até as 18h. Total: R$ 120." },
  { id: "roberto", grupo: "hoje", carro: "Corolla · PKM9A33", motivo: "Orçamento da suspensão, R$ 1.240, sem resposta há 26 horas.", tipo: "Orçamento parado", cor: cores.aguardando, quando: "enviado ontem, 07:40", fone: "(48) 9 9••• 3015",
    msg: "Oi, Roberto! Tudo bem? Passando para saber se você viu o orçamento da suspensão do Corolla (R$ 1.240). Se tiver dúvida, o Rafael explica por telefone. É só responder aqui." },
  { id: "valdir", grupo: "hoje", carro: "Palio · MJK4E88", motivo: "A revisão anual venceu há 20 dias.", tipo: "Revisão vencida", cor: cores.vencido, quando: "venceu em 17/11", fone: "(48) 9 9••• 4402",
    msg: "Oi, seu Valdir! A revisão anual do Palio venceu no dia 17 de novembro. Temos horário na quarta, às 8h ou às 14h. Quer que eu reserve um deles?" },
  { id: "patricia", grupo: "hoje", carro: "Sandero · MLB8C02", motivo: "Pediu horário hoje às 14:00 para ver os freios.", tipo: "Confirmar horário", cor: cores.diagnostico, quando: "pediu às 08:12", fone: "(48) 9 9••• 9120",
    msg: "Oi, Patrícia! Confirmado: hoje às 14h para os freios do Sandero, com o Joel. Endereço: Rua das Araucárias, 1200. Até mais tarde!" },
  { id: "henrique", grupo: "semana", carro: "Civic · PLX1F66", motivo: "O alinhamento ficou recomendado na última visita.", tipo: "Item adiado", cor: lembrete, quando: "quinta, 10/12", fone: "(48) 9 9••• 6637",
    msg: "Oi, Henrique! Em outubro ficou recomendado o alinhamento do Civic. Quer aproveitar esta semana? Temos horário na sexta de manhã." },
  { id: "bruna", grupo: "semana", carro: "Argo · QTR7B45", motivo: "Troca de óleo deve vencer em 9 dias, pelo km médio.", tipo: "Troca de óleo", cor: marcado, quando: "sexta, 11/12", fone: "(48) 9 9••• 2248",
    msg: "Oi, Bruna! Pelas nossas contas, a troca de óleo do Argo vence nos próximos dias. Quer marcar? Leva uns 40 minutos." },
  { id: "lucia", grupo: "semana", carro: "Corsa · MCE5A12", motivo: "Revisão anual vence em 30 dias.", tipo: "Revisão anual", cor: marcado, quando: "sábado, 12/12", fone: "(48) 9 9••• 0571",
    msg: "Oi, dona Lúcia! A revisão anual do Corsa vence no começo de janeiro. Quer deixar marcada desde já?" },
];

export const DATA_LEMBRETE_ADIADOS = "7 de janeiro";

/**
 * Lista de lembretes do momento. Se o Paulo deixou itens para depois, entra um lembrete
 * programado para ele, com o que ficou adiado.
 */
export function lembretesAtuais(aprovacao: Aprovacao | null, lembrarAdiados = true): Lembrete[] {
  if (!aprovacao || aprovacao.adiados.length === 0 || !lembrarAdiados) return lembretesBase;
  const adiados = listaItens(nomesItens(aprovacao.adiados));
  const ficou = aprovacao.adiados.length === 1 ? "ficou" : "ficaram";
  return [
    ...lembretesBase,
    {
      id: "paulo",
      grupo: "depois",
      carro: "Gol · QHT3B21",
      motivo: "No orçamento 1043, " + ficou + " para depois: " + adiados + ".",
      tipo: "Item adiado",
      cor: lembrete,
      quando: DATA_LEMBRETE_ADIADOS,
      fone: "(48) 9 9••• 2210",
      msg: "Oi, Paulo! No orçamento do Gol, em dezembro, " + ficou + " para depois: " + adiados + ". Quer marcar agora? Leva cerca de uma hora.",
    },
  ];
}

/** Quantos lembretes de hoje ainda faltam avisar (o número no menu). */
export function lembretesPendentesHoje(lista: Lembrete[], avisados: string[]): number {
  return lista.filter((l) => l.grupo === "hoje" && !avisados.includes(l.id)).length;
}

export function marcarAvisado(avisados: string[], id: string): string[] {
  return avisados.includes(id) ? avisados : [...avisados, id];
}

export function desfazerAviso(avisados: string[], id: string): string[] {
  return avisados.filter((x) => x !== id);
}

/** Link do WhatsApp só com o texto: quem envia é a oficina, pelo próprio aparelho. */
export function linkWhatsApp(texto: string): string {
  return "https://wa.me/?text=" + encodeURIComponent(texto);
}
