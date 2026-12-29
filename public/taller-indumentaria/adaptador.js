// El taller se creó como página de Claude y usa window.claude.use("downloads") para guardar archivos.
// Fuera de Claude eso no existe: acá se ofrece lo mismo con una descarga normal del navegador.
(function () {
  if (window.claude && window.claude.use) return;
  var TIPOS = { svg: "image/svg+xml", txt: "text/plain;charset=utf-8", png: "image/png" };
  var descargas = {
    save: function (o) {
      return new Promise(function (listo) {
        var ext = o.filename.split(".").pop();
        var blob = o.data instanceof Blob ? o.data : new Blob([o.data], { type: TIPOS[ext] || "application/octet-stream" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = o.filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
        listo();
      });
    },
  };
  window.claude = {
    use: function (nombre) {
      return Promise.resolve(nombre === "downloads" ? descargas : null);
    },
  };
})();