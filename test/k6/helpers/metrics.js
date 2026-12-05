import { Counter, Rate, Trend } from 'k6/metrics';

export const tempoCadastroUsuario = new Trend('tempo_cadastro_usuario', true);
export const tempoCadastroEntidade = new Trend('tempo_cadastro_entidade', true);
export const tempoConsultaEntidade = new Trend('tempo_consulta_entidade', true);
export const totalCadastrosSucesso = new Counter('total_cadastros_sucesso');
export const taxaFalhaRequisicao = new Rate('taxa_falha_requisicao');
