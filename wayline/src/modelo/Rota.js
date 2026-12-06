import PontoGPS from './PontoGPS';

export const Modo = {
  PREDEFINIDA: 'PREDEFINIDA',
  CRIADA: 'CRIADA',
  LIVRE: 'LIVRE',
};

export default class Rota {
  constructor(id, nome, modo) {
    this.id = id;
    this.nome = nome;
    this.modo = modo;
    this.pontos = [];
  }

  adicionarPonto(ponto) {
    this.pontos.push(ponto);
  }

  static criada(nome, pontos) {
    const rota = new Rota('criada_' + Date.now(), nome, Modo.CRIADA);
    pontos.forEach((p) => rota.adicionarPonto(new PontoGPS(p.latitude, p.longitude, 0)));
    return rota;
  }

  toJson() {
    return {
      id: this.id,
      nome: this.nome,
      modo: this.modo,
      pontos: this.pontos.map((p) => p.toJson()),
    };
  }

  static fromJson(obj) {
    const rota = new Rota(obj.id, obj.nome, obj.modo);
    (obj.pontos ?? []).forEach((p) => rota.adicionarPonto(PontoGPS.fromJson(p)));
    return rota;
  }
}
