import test from "node:test";
import assert from "node:assert/strict";
import {
  aprovar,
  buscarVeiculos,
  colunasPatio,
  contarPorFiltro,
  desfazerAviso,
  escolhasIniciais,
  estadoInicial,
  etapaDoGol,
  lembretesAtuais,
  lembretesPendentesHoje,
  linkWhatsApp,
  marcarAvisado,
  mensagemOrcamento,
  normalizar,
  totais,
  veiculos,
} from "../app/oficina/model.ts";

test("o orçamento começa com R$ 404 agora e R$ 158 para depois", () => {
  assert.deepEqual(totais(escolhasIniciais), { agora: 404, depois: 158, tudo: 562 });
});

test("trocar um item de grupo muda os totais e a mensagem", () => {
  const escolhas = { ...escolhasIniciais, n1: "depois" };
  assert.deepEqual(totais(escolhas), { agora: 215, depois: 347, tudo: 562 });
  assert.match(mensagemOrcamento(escolhas), /R\$ 215 no que é necessário agora, e R\$ 347 em itens que podem esperar/);
  assert.deepEqual(escolhasIniciais.n1, "agora", "a semente não pode ser alterada");
});

test("sem itens para depois, a mensagem não fala em esperar", () => {
  const tudoAgora = { n1: "agora", n2: "agora", n3: "agora", r1: "agora", r2: "agora" };
  const msg = mensagemOrcamento(tudoAgora);
  assert.match(msg, /R\$ 562 no que é necessário agora\./);
  assert.doesNotMatch(msg, /esperar/);
  assert.doesNotMatch(msg, /automátic/i);
});

test("aprovação parcial soma os marcados e guarda os adiados", () => {
  const r = aprovar(["n1", "n2", "n3"]);
  assert.equal(r.ok, true);
  assert.equal(r.valor.total, 404);
  assert.deepEqual(r.valor.adiados, ["r1", "r2"]);
});

test("não dá para aprovar sem nenhum item", () => {
  const r = aprovar([]);
  assert.equal(r.ok, false);
  assert.match(r.erro, /pelo menos um item/);
});

test("o Gol anda no pátio: diagnóstico, aguardando e em serviço", () => {
  const inicio = estadoInicial();
  assert.equal(etapaDoGol(inicio), "diagnostico");
  const coluna = (estado) => colunasPatio(estado).find((c) => c.carros.some((x) => x.placa === "QHT3B21")).id;
  assert.equal(coluna(inicio), "diagnostico");
  const enviado = { ...inicio, enviadoEm: "09:41" };
  assert.equal(coluna(enviado), "aguardando");
  const aprovado = { ...enviado, aprovacao: aprovar(["n1", "n2", "n3"]).valor };
  assert.equal(coluna(aprovado), "servico");
  const total = (estado) => colunasPatio(estado).reduce((s, c) => s + c.carros.length, 0);
  assert.equal(total(inicio), 9);
  assert.equal(total(aprovado), 9);
});

test("itens adiados viram um lembrete programado do Paulo", () => {
  assert.equal(lembretesAtuais(null).some((l) => l.id === "paulo"), false);
  const tudo = aprovar(["n1", "n2", "n3", "r1", "r2"]).valor;
  assert.equal(lembretesAtuais(tudo).some((l) => l.id === "paulo"), false);
  const parcial = aprovar(["n1", "n2", "n3"]).valor;
  const paulo = lembretesAtuais(parcial).find((l) => l.id === "paulo");
  assert.equal(paulo.grupo, "depois");
  assert.match(paulo.motivo, /ficaram para depois: alinhamento e balanceamento, palhetas do limpador/);
  const um = aprovar(["n1", "n2", "n3", "r1"]).valor;
  assert.match(lembretesAtuais(um).find((l) => l.id === "paulo").msg, /ficou para depois: palhetas do limpador/);
});

test("avisar e desfazer mudam só a contagem de hoje", () => {
  const lista = lembretesAtuais(null);
  assert.equal(lembretesPendentesHoje(lista, []), 4);
  const avisados = marcarAvisado([], "roberto");
  assert.equal(lembretesPendentesHoje(lista, avisados), 3);
  assert.deepEqual(marcarAvisado(avisados, "roberto"), ["roberto"], "marcar duas vezes não duplica");
  assert.equal(lembretesPendentesHoje(lista, marcarAvisado(avisados, "henrique")), 3, "lembrete da semana não conta hoje");
  assert.equal(lembretesPendentesHoje(lista, desfazerAviso(avisados, "roberto")), 4);
});

test("a busca ignora acento, maiúscula e pontuação", () => {
  assert.equal(normalizar("Patrícia H."), "patriciah");
  assert.deepEqual(buscarVeiculos(veiculos, "pau", "todos").map((v) => v.placa), ["QHT3B21"]);
  assert.deepEqual(buscarVeiculos(veiculos, "LÚCIA s", "todos").map((v) => v.placa), ["MCE5A12"]);
  assert.equal(buscarVeiculos(veiculos, "lucia", "todos").length, 2, "Lúcia e Luciano");
  assert.deepEqual(buscarVeiculos(veiculos, "qht-3b21", "todos").map((v) => v.placa), ["QHT3B21"]);
  assert.equal(buscarVeiculos(veiculos, "onix", "todos").length, 2);
  assert.equal(buscarVeiculos(veiculos, "onix", "hoje").length, 1);
  assert.equal(buscarVeiculos(veiculos, "zzz", "todos").length, 0);
});

test("os filtros de veículos somam os 18 carros", () => {
  assert.equal(contarPorFiltro(veiculos, "todos"), 18);
  const partes = ["oficina", "hoje", "lembrete", "sumido"].map((f) => contarPorFiltro(veiculos, f));
  assert.deepEqual(partes, [9, 4, 4, 1]);
  assert.equal(partes.reduce((a, b) => a + b, 0), 18);
});

test("o link do WhatsApp leva só o texto, sem número", () => {
  const link = linkWhatsApp("Oi, Juliana!");
  assert.equal(link, "https://wa.me/?text=Oi%2C%20Juliana!");
});

test("marcado como pronto, o Gol vai para a coluna Pronto (só depois de aprovado)", () => {
  const inicio = estadoInicial();
  assert.equal(etapaDoGol({ ...inicio, prontoEm: "15:40" }), "diagnostico", "sem aprovação não fica pronto");
  const aprovado = { ...inicio, enviadoEm: "09:41", aprovacao: aprovar(["n1", "n2", "n3"]).valor };
  const pronto = { ...aprovado, prontoEm: "15:40" };
  assert.equal(etapaDoGol(pronto), "pronto");
  const coluna = colunasPatio(pronto).find((c) => c.id === "pronto");
  assert.equal(coluna.carros[0].placa, "QHT3B21");
  assert.equal(coluna.carros[0].tempo, "pronto às 15:40");
});
