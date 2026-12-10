export default class Multimedia {
  constructor(caminho, instante) {
    if (new.target === Multimedia) {
      throw new Error('Multimedia é abstrata: usa Foto ou Video');
    }
    this.caminho = caminho;
    this.instante = instante;
  }
}
