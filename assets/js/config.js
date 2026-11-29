/*
 * Einstellungen der Website.
 * orderEndpoint: Web-App-URL des Google Apps Scripts (endet auf /exec).
 * Die URL ist öffentlich sichtbar – das ist normal und ungefährlich: Das Script prüft
 * jede Bestellung serverseitig und rechnet die Preise selbst. Es gehören hier KEINE
 * Passwörter oder Schlüssel hinein. Siehe docs/ANLEITUNG.md, Kapitel 3.
 */
window.NOMAD_CONFIG = {
  orderEndpoint: `https://script.google.com/macros/s/AKfycbzP2paw7bo0u0A4WP0g2AsKEMC5OMbBr6BlIvvrYWr-2yjW0Qvhk_4AjVwWdEVsH2rd/exec`
};

