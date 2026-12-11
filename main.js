(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ——— WhatsApp: un solo número en <body data-whatsapp="51987654321"> ———
     Mientras esté vacío, los enlaces [data-wa] siguen ocultos (no se publica un enlace roto). */
  var body = document.body;
  var number = (body.getAttribute("data-whatsapp") || "").replace(/\D/g, "");
  if (number.length >= 8) {
    var text = encodeURIComponent(body.getAttribute("data-wa-text") || "");
    var url = "https://wa.me/" + number + (text ? "?text=" + text : "");
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.setAttribute("href", url);
      a.hidden = false;
    });
  }

  /* ——— Google Maps: <body data-coords="lat,lng"> manda; si falta, se usa data-city ——— */
  var coords = (body.getAttribute("data-coords") || "").replace(/\s+/g, "");
  var city = (body.getAttribute("data-city") || "").trim();
  var target = null;
  if (/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(coords)) {
    target = { query: coords, embed: coords + "(Coco+Loco)" };
  } else if (city) {
    var place = "Calle de la Conquista 1571, " + city + ", Perú";
    target = { query: encodeURIComponent(place), embed: encodeURIComponent(place) };
  }
  if (target) {
    var mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + target.query;
    document.querySelectorAll("[data-maps]").forEach(function (a) {
      a.setAttribute("href", mapsUrl);
    });
    var embed = document.querySelector("[data-map]");
    if (embed) {
      embed.setAttribute("src", "https://www.google.com/maps?q=" + target.embed + "&hl=es&z=18&output=embed");
    }
  }

  /* ——— Barra: fondo sólido al salir de la portada ——— */
  var bar = document.querySelector("[data-bar]");
  if (bar) {
    var syncBar = function () {
      bar.classList.toggle("is-stuck", (window.scrollY || 0) > 8);
    };
    window.addEventListener("scroll", syncBar, { passive: true });
    syncBar();
  }

  /* ——— Entradas por scroll ——— */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var group = el.parentElement ? el.parentElement.querySelectorAll(":scope > .reveal") : [];
          var index = Array.prototype.indexOf.call(group, el);
          el.style.transitionDelay = !reduceMotion.matches && index > 0 ? index * 70 + "ms" : "0ms";
          el.classList.add("is-in");
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ——— Galería: visor de fotos (sin pies de foto) ——— */
  var viewer = document.querySelector("[data-viewer]");
  if (viewer && typeof viewer.showModal === "function") {
    var viewerImg = document.createElement("img");
    viewerImg.className = "viewer__img";
    viewerImg.decoding = "async";
    viewer.appendChild(viewerImg);
    document.querySelectorAll(".tile").forEach(function (tile) {
      tile.addEventListener("click", function () {
        var img = tile.querySelector("img");
        viewerImg.src = tile.getAttribute("data-full");
        viewerImg.alt = img ? img.alt : "";
        viewer.showModal();
      });
    });
    viewer.querySelector("[data-close]").addEventListener("click", function () {
      viewer.close();
    });
    viewer.addEventListener("click", function (e) {
      if (e.target === viewer) viewer.close();
    });
  } else {
    document.querySelectorAll(".tile").forEach(function (tile) {
      tile.style.cursor = "default";
    });
  }
})();
