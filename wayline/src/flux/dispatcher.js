// Entrega cada action a todas as stores registadas.ent
export default class Dispatcher {
  constructor() {
    this.ouvintes = [];       // funções das stores registadas
    this.aDespachar = false;  // true enquanto está a entregar uma action
  }

  // Regista uma store como interessada nas actions.
  register(ouvinte) {
    this.ouvintes.push(ouvinte);
  }

  // Entrega a action a todas as stores registadas.
  dispatch(action) {
    if (this.aDespachar) {
      throw new Error('Não se pode despachar dentro de outro despacho');
    }
    this.aDespachar = true;
    try {
      for (const ouvinte of this.ouvintes) {
        ouvinte(action);
      }
    } finally {
      this.aDespachar = false;
    }
  }
}

// A instância única, partilhada por todas as actions e stores.
export const dispatcher = new Dispatcher();
