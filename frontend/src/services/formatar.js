const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarMoeda(valor) {
  return moeda.format(valor ?? 0);
}

export function formatarDataHora(valor) {
  return new Date(valor).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

// "2026-12-14" vira "14/12" (sem usar Date, para evitar problema de fuso horário)
export function formatarDiaMes(dataIso) {
  const [, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}`;
}