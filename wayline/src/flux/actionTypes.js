// Nomes de todas as ações que podem ser despachadas.
// Usar sempre estas constantes evita erros de escrita nos textos.
export const ActionTypes = {
  // autenticação
  LOGIN_PEDIDO: 'LOGIN_PEDIDO',
  LOGIN_SUCESSO: 'LOGIN_SUCESSO',
  LOGIN_ERRO: 'LOGIN_ERRO',
  LOGOUT: 'LOGOUT',
  TOKEN_RENOVADO: 'TOKEN_RENOVADO',

  // navegação
  NAVEGAR: 'NAVEGAR',
  VOLTAR: 'VOLTAR',

  // rotas
  ROTAS_PEDIDO: 'ROTAS_PEDIDO',
  ROTAS_CARREGADAS: 'ROTAS_CARREGADAS',
  ROTAS_ERRO: 'ROTAS_ERRO',
  ROTA_GUARDADA: 'ROTA_GUARDADA',
  ROTA_RENOMEADA: 'ROTA_RENOMEADA',
  ROTA_APAGADA: 'ROTA_APAGADA',
  ROTA_ESCOLHIDA: 'ROTA_ESCOLHIDA',

  // planeamento de uma rota no mapa
  PLANEAMENTO_LIMPO: 'PLANEAMENTO_LIMPO',
  PONTO_ADICIONADO: 'PONTO_ADICIONADO',
  PONTO_DESFEITO: 'PONTO_DESFEITO',
  PERCURSO_PEDIDO: 'PERCURSO_PEDIDO',
  PERCURSO_CALCULADO: 'PERCURSO_CALCULADO',
  PERCURSO_ERRO: 'PERCURSO_ERRO',
  // as restantes juntam-se aqui à medida que forem precisas
};
