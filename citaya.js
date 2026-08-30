(function (global) {
  var DAYS = [
    { i: 1, l: "Lun" },
    { i: 2, l: "Mar" },
    { i: 3, l: "Mié" },
    { i: 4, l: "Jue" },
    { i: 5, l: "Vie" },
    { i: 6, l: "Sáb" },
    { i: 0, l: "Dom" },
  ];

  var MESES = "ene feb mar abr may jun jul ago sep oct nov dic".split(" ");
  var DIAS = "domingo lunes martes miércoles jueves viernes sábado".split(" ");

  function encodeConfig(obj) {
    var json = JSON.stringify(obj);
    var b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function decodeConfig(raw) {
    if (!raw) return null;
    var s = String(raw).replace(/^#/, "").trim();
    if (!s || s === "demo") return null;
    try {
      s = s.replace(/-/g, "+").replace(/_/g, "/");
      while (s.length % 4) s += "=";
      var json = decodeURIComponent(escape(atob(s)));
      var o = JSON.parse(json);
      if (!o || !o.n || !o.w) return null;
      return o;
    } catch (e) {
      return null;
    }
  }

  function normalizePhone(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (!d) return "";
    if (d.indexOf("591") === 0 && d.length >= 11) return d;
    if (d.length === 8) return "591" + d;
    if (d.length === 7) return "591" + d;
    return d;
  }

  function toMin(hhmm) {
    var p = String(hhmm).split(":");
    return Number(p[0]) * 60 + Number(p[1] || 0);
  }

  function fromMin(m) {
    var h = Math.floor(m / 60);
    var min = m % 60;
    return (h < 10 ? "0" : "") + h + ":" + (min < 10 ? "0" : "") + min;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function ymd(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function labelFecha(d) {
    return DIAS[d.getDay()] + " " + d.getDate() + " " + MESES[d.getMonth()];
  }

  function rangesOf(cfg) {
    var list = [];
    if (cfg.a && cfg.a[0] && cfg.a[1]) list.push(cfg.a);
    if (cfg.b && cfg.b[0] && cfg.b[1]) list.push(cfg.b);
    return list;
  }

  function buildSlots(cfg, from, daysAhead) {
    var step = Number(cfg.s) || 40;
    var days = cfg.d && cfg.d.length ? cfg.d : [1, 2, 3, 4, 5];
    var ranges = rangesOf(cfg);
    if (!ranges.length) ranges = [["09:00", "12:00"], ["15:00", "18:00"]];
    var out = [];
    var start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    var now = from.getTime() + 30 * 60 * 1000;
    for (var i = 0; i < (daysAhead || 14); i++) {
      var day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      if (days.indexOf(day.getDay()) === -1) continue;
      for (var r = 0; r < ranges.length; r++) {
        var a = toMin(ranges[r][0]);
        var b = toMin(ranges[r][1]);
        for (var t = a; t + step <= b; t += step) {
          var dt = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(t / 60), t % 60);
          if (dt.getTime() < now) continue;
          out.push({
            iso: ymd(day) + "T" + fromMin(t),
            fecha: ymd(day),
            hora: fromMin(t),
            label: labelFecha(day) + " · " + fromMin(t),
            dayLabel: labelFecha(day),
          });
        }
      }
    }
    return out;
  }

  function waUrl(phone, text) {
    return "https://wa.me/" + normalizePhone(phone) + "?text=" + encodeURIComponent(text);
  }

  function bookingMessage(cfg, slot, patient, kind) {
    var quien = patient ? patient.trim() : "";
    var linea = quien ? "Hola, soy " + quien + "." : "Hola.";
    return (
      linea +
      " Quiero cita el " +
      slot.dayLabel +
      " a las " +
      slot.hora +
      (kind ? " (" + kind + ")" : "") +
      ". Consultorio: " +
      cfg.n +
      "."
    );
  }

  function copyText(str) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(str);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = str;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (e) {
        reject(e);
      }
      document.body.removeChild(ta);
    });
  }

  function isPro() {
    try {
      return localStorage.getItem("citaya_pro") === "1";
    } catch (e) {
      return false;
    }
  }

  function setPro() {
    try {
      localStorage.setItem("citaya_pro", "1");
    } catch (e) {}
  }

  function payHref() {
    var p = global.CITAYA_PAY || {};
    if (p.polarCheckout) return p.polarCheckout;
    var mail = p.email || "adrianoliver.dev@gmail.com";
    var usd = p.proUsd || 19;
    return (
      "mailto:" +
      mail +
      "?subject=" +
      encodeURIComponent("CitaYa Pro $" + usd) +
      "&body=" +
      encodeURIComponent(
        "Quiero CitaYa Pro ($" +
          usd +
          " USD). Pago con Polar (tarjeta) o QR/transferencia Bolivia. Nombre del consultorio:"
      )
    );
  }

  global.CitaYa = {
    DAYS: DAYS,
    encodeConfig: encodeConfig,
    decodeConfig: decodeConfig,
    normalizePhone: normalizePhone,
    buildSlots: buildSlots,
    waUrl: waUrl,
    bookingMessage: bookingMessage,
    copyText: copyText,
    isPro: isPro,
    setPro: setPro,
    payHref: payHref,
    labelFecha: labelFecha,
  };
})(window);
