import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  checkin,
  converterPerfilParaJornada,
  diaCivil,
  feitoHoje,
  instrucao,
  painel,
} from "../src/lib/jornada.ts";
import type {
  Estado,
  Nivel,
  Perfil,
  Plano30Dias,
  VakCodigo,
} from "../src/lib/jornada.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const planoPath = path.resolve(__dirname, "../src/data/plano_30_dias.json");
const plano = JSON.parse(fs.readFileSync(planoPath, "utf8")) as Plano30Dias;

const perfilExemplo: Perfil = {
  crencas: "medio",
  gatilhos: "alto",
  recursos: "baixo",
  vak: "V",
};

/** Simula o UPDATE atômico no banco (uma única transação vence a condição temporal). */
function criarRepositorioAtomico(inicial: Estado) {
  let estadoAtual: Estado = { ...inicial };
  let mutex = Promise.resolve();

  const postCheckin = (agora: Date): Promise<{ status: number; estado: Estado; error?: string }> => {
    const operacao = mutex.then(() => {
      if (estadoAtual.diaAtual > 30) {
        return { status: 409, estado: { ...estadoAtual }, error: "JORNADA_CONCLUIDA" };
      }
      if (feitoHoje(estadoAtual, agora)) {
        return { status: 409, estado: { ...estadoAtual }, error: "JA_FEITO_HOJE" };
      }
      estadoAtual = checkin(estadoAtual, agora);
      return { status: 200, estado: { ...estadoAtual } };
    });
    mutex = operacao.then(
      () => undefined,
      () => undefined
    );
    return operacao;
  };

  return {
    getEstado: () => ({ ...estadoAtual }),
    postCheckin,
  };
}

test("1. primeiro acesso: 0 / 30, botão MARCAR e instrução do dia 1", () => {
  const estado: Estado = { diaAtual: 1, ultimoCheckin: null };
  const agora = new Date("2026-11-26T10:00:00-03:00");

  const resumo = painel(estado, agora);
  assert.equal(resumo.concluidos, 0);
  assert.equal(resumo.percentual, 0);
  assert.equal(resumo.diaExibido, 1);
  assert.equal(resumo.botao, "MARCAR");

  const inst = instrucao(plano, resumo.diaExibido, perfilExemplo);
  assert.equal(inst.titulo, "Ponto de partida");
  assert.equal(inst.fase, "Perceber");
  assert.ok(inst.texto.includes("Escreva o objetivo em um cartão e deixe à vista."));
});

test("2. um clique: 1 / 30, botão desativado (CONCLUIDO_HOJE) e mesma instrução do dia", () => {
  const inicial: Estado = { diaAtual: 1, ultimoCheckin: null };
  const agora = new Date("2026-11-26T14:30:00-03:00");

  const aposCheckin = checkin(inicial, agora);
  assert.equal(aposCheckin.diaAtual, 2);
  assert.equal(aposCheckin.ultimoCheckin?.getTime(), agora.getTime());

  const resumo = painel(aposCheckin, new Date("2026-11-26T22:00:00-03:00"));
  assert.equal(resumo.concluidos, 1);
  assert.equal(resumo.percentual, 3);
  assert.equal(resumo.diaExibido, 1);
  assert.equal(resumo.botao, "CONCLUIDO_HOJE");

  const instAntes = instrucao(plano, 1, perfilExemplo);
  const instDepois = instrucao(plano, resumo.diaExibido, perfilExemplo);
  assert.deepEqual(instDepois, instAntes);
});

test("3. segundo check-in no mesmo dia: recusado com erro e status 409", async () => {
  const inicial: Estado = { diaAtual: 1, ultimoCheckin: null };
  const agora1 = new Date("2026-11-26T09:00:00-03:00");
  const agora2 = new Date("2026-11-26T18:00:00-03:00");

  const aposPrimeiro = checkin(inicial, agora1);
  assert.throws(() => checkin(aposPrimeiro, agora2), /JA_FEITO_HOJE/);

  const repo = criarRepositorioAtomico(inicial);
  const r1 = await repo.postCheckin(agora1);
  const r2 = await repo.postCheckin(agora2);
  assert.equal(r1.status, 200);
  assert.equal(r2.status, 409);
  assert.equal(r2.error, "JA_FEITO_HOJE");
  assert.equal(repo.getEstado().diaAtual, 2);
});

test("4. duas requisições simultâneas: conta só uma (200 e 409)", async () => {
  const repo = criarRepositorioAtomico({ diaAtual: 1, ultimoCheckin: null });
  const agora = new Date("2026-11-26T12:00:00-03:00");

  const [res1, res2] = await Promise.all([
    repo.postCheckin(agora),
    repo.postCheckin(agora),
  ]);

  const statuses = [res1.status, res2.status].sort((a, b) => a - b);
  assert.deepEqual(statuses, [200, 409]);
  assert.equal(repo.getEstado().diaAtual, 2);
});

test("5. virada do dia à meia-noite de America/Fortaleza", () => {
  const checkinNoite = new Date("2026-11-26T23:59:59-03:00"); // 2026-11-27T02:59:59Z
  const estado: Estado = { diaAtual: 2, ultimoCheckin: checkinNoite };

  assert.equal(diaCivil(checkinNoite), "2026-11-26");

  // Ainda 23:59:59 em Fortaleza (já dia 27 em UTC!)
  assert.equal(feitoHoje(estado, new Date("2026-11-26T23:59:59-03:00")), true);

  // Virada exata para 00:00:00 em Fortaleza
  const meiaNoiteFortaleza = new Date("2026-11-27T00:00:00-03:00");
  assert.equal(diaCivil(meiaNoiteFortaleza), "2026-11-27");
  assert.equal(feitoHoje(estado, meiaNoiteFortaleza), false);
});

test("6. dia seguinte: exibe instrução do dia 2 e botão MARCAR", () => {
  const estado: Estado = {
    diaAtual: 2,
    ultimoCheckin: new Date("2026-11-26T20:00:00-03:00"),
  };
  const diaSeguinte = new Date("2026-11-27T08:00:00-03:00");

  const resumo = painel(estado, diaSeguinte);
  assert.equal(resumo.concluidos, 1);
  assert.equal(resumo.diaExibido, 2);
  assert.equal(resumo.botao, "MARCAR");

  const inst = instrucao(plano, resumo.diaExibido, perfilExemplo);
  assert.equal(inst.titulo, "Check do corpo");
  assert.equal(inst.fase, "Perceber");
});

test("7. dia 30 concluído: 30 / 30 (100%) e botão REAVALIAR", () => {
  const estadoDia30: Estado = {
    diaAtual: 30,
    ultimoCheckin: new Date("2026-12-25T10:00:00-03:00"),
  };
  const agoraDia30 = new Date("2026-12-26T10:00:00-03:00");

  const aposUltimoCheckin = checkin(estadoDia30, agoraDia30);
  assert.equal(aposUltimoCheckin.diaAtual, 31);

  const resumo = painel(aposUltimoCheckin, agoraDia30);
  assert.equal(resumo.concluidos, 30);
  assert.equal(resumo.percentual, 100);
  assert.equal(resumo.diaExibido, 30);
  assert.equal(resumo.botao, "REAVALIAR");

  assert.throws(
    () => checkin(aposUltimoCheckin, new Date("2026-12-27T10:00:00-03:00")),
    /JORNADA_CONCLUIDA/
  );
});

test("8. todas as 81 combinações geram instrução válida nos 30 dias", () => {
  const niveis: Nivel[] = ["baixo", "medio", "alto"];
  const vaks: VakCodigo[] = ["V", "A", "C"];
  let combinacoes = 0;
  let instrucoesGeradas = 0;

  assert.equal(plano.dias.length, 30);

  for (const crencas of niveis) {
    for (const gatilhos of niveis) {
      for (const recursos of niveis) {
        for (const vak of vaks) {
          combinacoes++;
          const perfil: Perfil = { crencas, gatilhos, recursos, vak };
          for (let dia = 1; dia <= 30; dia++) {
            const inst = instrucao(plano, dia, perfil);
            assert.ok(inst.titulo.length > 0);
            assert.ok(inst.fase.length > 0);
            assert.ok(inst.texto.includes(plano.dias[dia - 1].acao));
            assert.ok(inst.texto.includes(plano.dias[dia - 1].como[vak]));

            const dim = plano.dias[dia - 1].dimensao_ajuste;
            if (dim) {
              assert.ok(inst.texto.includes(plano.ajustes[dim][perfil[dim]]));
            }
            instrucoesGeradas++;
          }
        }
      }
    }
  }

  assert.equal(combinacoes, 81);
  assert.equal(instrucoesGeradas, 81 * 30);

  // Valida conversor de rótulos do motor de avaliação
  assert.deepEqual(
    converterPerfilParaJornada({
      crencasLevel: "BAIXO",
      gatilhosLevel: "MÉDIO",
      recursosLevel: "ALTO",
      vakLevel: "SINESTÉSICO",
    }),
    { crencas: "baixo", gatilhos: "medio", recursos: "alto", vak: "C" }
  );
});
