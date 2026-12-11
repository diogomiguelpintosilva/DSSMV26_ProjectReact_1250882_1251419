import { dispatcher } from './dispatcher';

// Classe base das stores: guarda o estado e avisa os ecrãs quando muda.
export default class Store {
  constructor(estadoInicial) {
    this.estado = estadoInicial;
    this.ouvintes = new Set(); // funções a avisar quando o estado muda
    // Liga esta store ao dispatcher.
    dispatcher.register((action) => this.tratar(action));
  }

  // Devolve o estado atual.
  getState() {
    return this.estado;
  }

  // Um ecrã pede para ser avisado das mudanças.
  // Devolve uma função para cancelar o aviso.
  subscribe(ouvinte) {
    this.ouvintes.add(ouvinte);
    return () => this.ouvintes.delete(ouvinte);
  }

  // Avisa todos os ecrãs de que o estado mudou.
  emitirMudanca() {
    this.ouvintes.forEach((ouvinte) => ouvinte());
  }

  // Cada store concreta redefine este método para reagir às actions.
  // O estado deve ser sempre substituído por um objeto novo.
  tratar(action) {}
}
