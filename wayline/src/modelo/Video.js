import Multimedia from './Multimedia';

export default class Video extends Multimedia {
  constructor(caminho, instante, duracaoMs) {
    super(caminho, instante);
    this.duracaoMs = duracaoMs;
  }
}
