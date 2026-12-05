import { SharedArray } from 'k6/data';

export const massaDados = new SharedArray('massa_dados_gestao', function () {
  return JSON.parse(open('../data/massa-dados.json'));
});

export function pickMassaItem(vu, iter) {
  const index = (vu + iter) % massaDados.length;
  return massaDados[index];
}
