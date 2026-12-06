export default class PontoGPS {
  constructor(latitude, longitude, instante) {
    this.latitude = latitude;
    this.longitude = longitude;
    this.instante = instante;
  }

  toJson() {
    return { lat: this.latitude, lon: this.longitude, t: this.instante };
  }

  static fromJson(obj) {
    return new PontoGPS(obj.lat, obj.lon, obj.t ?? 0);
  }
}
