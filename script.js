/* =========================================================
   Análisis de datos con Python y Looker Studio
   ========================================================= */
(function () {
  "use strict";

  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menú móvil ---------- */
  var menuBtn = $("#menuBtn");
  var nav = $("#nav");
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("a", nav).forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Enlace activo según la sección visible ---------- */
  var links = $$("a", nav);
  var sections = links.map(function (a) { return $(a.getAttribute("href")); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id);
          });
        }
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    sections.forEach(function (s) { if (s) io.observe(s); });
  }

  /* ---------- Pestañas accesibles (con teclado) ---------- */
  function setupTabs(tablist, onSelect, vertical) {
    var tabs = $$('[role="tab"]', tablist);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      onSelect(tab);
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var prev = vertical ? "ArrowUp" : "ArrowLeft";
        var next = vertical ? "ArrowDown" : "ArrowRight";
        var j = null;
        if (e.key === next) j = (i + 1) % tabs.length;
        else if (e.key === prev) j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
  }

  var toolTabs = $("[data-tabs] .tablist");
  setupTabs(toolTabs, function (tab) {
    $$("[data-tabs] .tabpanel").forEach(function (p) {
      p.hidden = p.id !== tab.getAttribute("aria-controls");
    });
  }, false);

  /* ---------- Copiar código ---------- */
  $$(".copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = $("code", btn.parentNode).textContent;
      var done = function () {
        btn.textContent = "Copiado";
        setTimeout(function () { btn.textContent = "Copiar"; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (err) {}
        document.body.removeChild(ta); done();
      }
    });
  });

  /* ---------- Hero: celda que se "escribe" y se ejecuta ---------- */
  var heroCode = $("#heroCode");
  var heroOut = $("#heroOut");
  var heroResult = $("#heroResult");
  var segments = [
    ["k", "import"], ["", " pandas "], ["k", "as"], ["", " pd\n\n"],
    ["", "ventas = pd."], ["f", "Series"], ["", "(["], ["n", "1200"], ["", ", "], ["n", "950"], ["", ", "],
    ["n", "1430"], ["", ", "], ["n", "1100"], ["", "])\n"],
    ["f", "print"], ["", "(ventas."], ["f", "mean"], ["", "())"]
  ];
  var total = segments.reduce(function (n, s) { return n + s[1].length; }, 0);

  function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function renderHero(n) {
    var html = "", left = n;
    for (var i = 0; i < segments.length && left > 0; i++) {
      var cls = segments[i][0], txt = segments[i][1].slice(0, left);
      left -= txt.length;
      html += cls ? '<span class="' + cls + '">' + esc(txt) + "</span>" : esc(txt);
    }
    heroCode.innerHTML = html;
  }

  if (reduceMotion) {
    renderHero(total);
    heroResult.textContent = "1170.0";
    heroOut.hidden = false;
  } else {
    var count = 0;
    heroCode.classList.add("caret");
    var timer = setInterval(function () {
      count += 1;
      renderHero(count);
      if (count >= total) {
        clearInterval(timer);
        heroCode.classList.remove("caret");
        setTimeout(function () {
          heroResult.textContent = "1170.0";
          heroOut.hidden = false;
        }, 450);
      }
    }, 38);
  }

  /* ---------- Unidad 2: demostración de filtrado ---------- */
  var ventasData = [
    ["Ana", "Enero", "Laptops", 3200],
    ["Ana", "Febrero", "Monitores", 1850],
    ["Ana", "Marzo", "Laptops", 2950],
    ["Luis", "Enero", "Teclados", 640],
    ["Luis", "Febrero", "Laptops", 3480],
    ["Luis", "Marzo", "Monitores", 2100],
    ["Carla", "Enero", "Monitores", 1720],
    ["Carla", "Febrero", "Teclados", 560],
    ["Carla", "Marzo", "Laptops", 4100],
    ["Carla", "Marzo", "Teclados", 720]
  ];
  var fV = $("#fVendedor"), fM = $("#fMes");
  function fillSelect(sel, values) {
    sel.innerHTML = "";
    ["Todos"].concat(values).forEach(function (v) {
      var o = document.createElement("option");
      o.value = v; o.textContent = v; sel.appendChild(o);
    });
  }
  function uniq(i) {
    return ventasData.map(function (r) { return r[i]; })
      .filter(function (v, k, a) { return a.indexOf(v) === k; });
  }
  fillSelect(fV, uniq(0));
  fillSelect(fM, uniq(1));

  function renderFilter() {
    var v = fV.value, m = fM.value;
    var rows = ventasData.filter(function (r) {
      return (v === "Todos" || r[0] === v) && (m === "Todos" || r[1] === m);
    });
    var body = $("#filterTable tbody");
    body.innerHTML = "";
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      r.forEach(function (c, i) {
        var td = document.createElement("td");
        td.textContent = i === 3 ? c.toLocaleString("es-PE") : c;
        if (i === 3) td.className = "num";
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    var conds = [];
    if (v !== "Todos") conds.push('(df["Vendedor"] == "' + v + '")');
    if (m !== "Todos") conds.push('(df["Mes"] == "' + m + '")');
    $("#filterCode").textContent = conds.length
      ? "filtrado = df[" + conds.join(" & ") + "]"
      : "filtrado = df  # sin filtros";
    var sum = rows.reduce(function (s, r) { return s + r[3]; }, 0);
    $("#filterCount").textContent = rows.length
      ? rows.length + " de " + ventasData.length + " filas. Total: S/ " + sum.toLocaleString("es-PE") + "."
      : "Ninguna fila cumple esos criterios. Prueba otra combinación.";
  }
  fV.addEventListener("change", renderFilter);
  fM.addEventListener("change", renderFilter);
  renderFilter();

  /* ---------- Utilidades de gráficos ---------- */
  function setupCanvas(canvas, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return ctx;
  }
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normalGen(seed) {
    var r = rng(seed);
    return function (mu, sd) {
      var u = 1 - r(), v = r();
      return mu + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  }
  function quantile(sorted, q) {
    var pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  }
  function pearson(a, b) {
    var n = a.length, ma = 0, mb = 0, i;
    for (i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
    ma /= n; mb /= n;
    var sab = 0, saa = 0, sbb = 0;
    for (i = 0; i < n; i++) {
      sab += (a[i] - ma) * (b[i] - mb);
      saa += Math.pow(a[i] - ma, 2);
      sbb += Math.pow(b[i] - mb, 2);
    }
    return sab / Math.sqrt(saa * sbb);
  }

  var INK = "#12203a", GRID = "#dbe3ec", TEAL = "#0b7f78", AMBER = "#f3b61f", BLUE = "#2f6fb5", SOFT = "#46546b";
  var FONT = '12px "JetBrains Mono", monospace';

  /* Datos de ejemplo (siempre los mismos) */
  var gn = normalGen(7);
  var groups = { A: [], B: [], C: [] }, i;
  for (i = 0; i < 80; i++) {
    groups.A.push(gn(50, 8));
    groups.B.push(gn(62, 11));
    groups.C.push(gn(55, 6));
  }
  var big = [];
  for (i = 0; i < 220; i++) big.push(gn(50, 10));

  var cv = { x1: [], x2: [], x3: [], x4: [], x5: [] };
  for (i = 0; i < 90; i++) {
    var a = gn(0, 1);
    var b = 0.8 * a + gn(0, 0.6);
    var c = 0.45 * a + gn(0, 0.9);
    var d = -0.6 * b + gn(0, 0.7);
    cv.x1.push(a); cv.x2.push(b); cv.x3.push(c); cv.x4.push(d); cv.x5.push(gn(0, 1));
  }
  var cvNames = ["Ventas", "Costos", "Clientes", "Margen", "Gasto"];
  var cvKeys = ["x1", "x2", "x3", "x4", "x5"];

  /* ---------- Unidad 3: explorador ---------- */
  var plotCanvas = $("#plotCanvas");
  var W = 640, H = 360;

  function frame(ctx, l, t, r, b) {
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(l, t); ctx.lineTo(l, b); ctx.lineTo(r, b); ctx.stroke();
  }
  function yTicks(ctx, l, r, t, b, min, max, n) {
    ctx.font = FONT; ctx.fillStyle = SOFT; ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (var k = 0; k <= n; k++) {
      var v = min + (max - min) * k / n, y = b - (b - t) * k / n;
      ctx.strokeStyle = GRID; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(r, y); ctx.stroke();
      ctx.fillText(String(Math.round(v)), l - 8, y);
    }
  }

  function drawHist(ctx) {
    var l = 56, r = W - 24, t = 24, b = H - 48, bins = 14;
    var min = 20, max = 80, step = (max - min) / bins, counts = [], k;
    for (k = 0; k < bins; k++) counts.push(0);
    big.forEach(function (v) {
      var idx = Math.min(bins - 1, Math.max(0, Math.floor((v - min) / step)));
      counts[idx]++;
    });
    var cmax = Math.ceil(Math.max.apply(null, counts) / 10) * 10;
    yTicks(ctx, l, r, t, b, 0, cmax, cmax / 10);
    var bw = (r - l) / bins;
    counts.forEach(function (c, j) {
      var h = (b - t) * c / cmax;
      ctx.fillStyle = TEAL; ctx.fillRect(l + j * bw + 1, b - h, bw - 2, h);
    });
    frame(ctx, l, t, r, b);
    ctx.fillStyle = SOFT; ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (k = 0; k <= 6; k++) ctx.fillText(String(min + k * 10), l + (r - l) * k / 6, b + 8);
    ctx.fillStyle = INK; ctx.fillText("Ventas diarias", (l + r) / 2, b + 28);
    ctx.save(); ctx.translate(16, (t + b) / 2); ctx.rotate(-Math.PI / 2);
    ctx.textBaseline = "middle"; ctx.fillText("Frecuencia", 0, 0); ctx.restore();
  }

  function drawBox(ctx, violin) {
    var l = 56, r = W - 24, t = 24, b = H - 48, min = 20, max = 100;
    function Y(v) { return b - (b - t) * (v - min) / (max - min); }
    yTicks(ctx, l, r, t, b, min, max, 4);
    var names = ["A", "B", "C"], cols = [TEAL, BLUE, AMBER];
    var slot = (r - l) / 3;
    names.forEach(function (n, j) {
      var cx = l + slot * (j + 0.5), data = groups[n].slice().sort(function (x, y) { return x - y; });
      var q1 = quantile(data, 0.25), q2 = quantile(data, 0.5), q3 = quantile(data, 0.75);
      var iqr = q3 - q1, lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr;
      var inside = data.filter(function (v) { return v >= lo && v <= hi; });
      var wl = inside[0], wh = inside[inside.length - 1];
      ctx.fillStyle = cols[j]; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;

      if (violin) {
        var mean = data.reduce(function (s, v) { return s + v; }, 0) / data.length;
        var sd = Math.sqrt(data.reduce(function (s, v) { return s + Math.pow(v - mean, 2); }, 0) / data.length);
        var bw = 1.06 * sd * Math.pow(data.length, -0.2), pts = [], v, dens, dmax = 0;
        for (v = min; v <= max; v += 1) {
          dens = 0;
          data.forEach(function (x) { dens += Math.exp(-0.5 * Math.pow((v - x) / bw, 2)); });
          pts.push([v, dens]); if (dens > dmax) dmax = dens;
        }
        var half = slot * 0.4;
        ctx.globalAlpha = 0.85; ctx.beginPath();
        pts.forEach(function (p, k) { var x = cx + half * p[1] / dmax; k ? ctx.lineTo(x, Y(p[0])) : ctx.moveTo(x, Y(p[0])); });
        for (var k2 = pts.length - 1; k2 >= 0; k2--) ctx.lineTo(cx - half * pts[k2][1] / dmax, Y(pts[k2][0]));
        ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
        ctx.fillStyle = INK; ctx.fillRect(cx - 5, Y(q3), 10, Y(q1) - Y(q3));
        ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(cx, Y(wh)); ctx.lineTo(cx, Y(wl)); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, Y(q2), 3, 0, 7); ctx.fill();
      } else {
        var bwid = slot * 0.4;
        ctx.beginPath(); ctx.moveTo(cx, Y(wh)); ctx.lineTo(cx, Y(q3)); ctx.moveTo(cx, Y(q1)); ctx.lineTo(cx, Y(wl));
        ctx.moveTo(cx - bwid / 3, Y(wh)); ctx.lineTo(cx + bwid / 3, Y(wh));
        ctx.moveTo(cx - bwid / 3, Y(wl)); ctx.lineTo(cx + bwid / 3, Y(wl)); ctx.stroke();
        ctx.fillRect(cx - bwid / 2, Y(q3), bwid, Y(q1) - Y(q3));
        ctx.strokeRect(cx - bwid / 2, Y(q3), bwid, Y(q1) - Y(q3));
        ctx.beginPath(); ctx.moveTo(cx - bwid / 2, Y(q2)); ctx.lineTo(cx + bwid / 2, Y(q2)); ctx.lineWidth = 3; ctx.stroke();
        ctx.lineWidth = 1.5;
        data.forEach(function (x) {
          if (x < lo || x > hi) { ctx.beginPath(); ctx.arc(cx, Y(x), 3.5, 0, 7); ctx.stroke(); }
        });
      }
      ctx.fillStyle = INK; ctx.font = FONT; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText("Sucursal " + n, cx, b + 10);
    });
    frame(ctx, l, t, r, b);
  }

  function drawHeat(ctx) {
    var n = 5, size = 52, ox = 120, oy = 40, hasLabel = true;
    function color(v) {
      var t = (v + 1) / 2, c1, c2, u;
      if (t < 0.5) { c1 = [47, 111, 181]; c2 = [255, 255, 255]; u = t / 0.5; }
      else { c1 = [255, 255, 255]; c2 = [214, 92, 40]; u = (t - 0.5) / 0.5; }
      return "rgb(" + [0, 1, 2].map(function (k) { return Math.round(c1[k] + (c2[k] - c1[k]) * u); }).join(",") + ")";
    }
    ctx.font = FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var v = pearson(cv[cvKeys[r]], cv[cvKeys[c]]);
        ctx.fillStyle = color(v); ctx.fillRect(ox + c * size, oy + r * size, size - 2, size - 2);
        if (hasLabel) { ctx.fillStyle = Math.abs(v) > 0.6 ? "#fff" : INK; ctx.fillText(v.toFixed(2), ox + c * size + size / 2 - 1, oy + r * size + size / 2 - 1); }
      }
      ctx.fillStyle = INK; ctx.textAlign = "right"; ctx.fillText(cvNames[r], ox - 10, oy + r * size + size / 2);
      ctx.textAlign = "center";
    }
    for (var k = 0; k < n; k++) ctx.fillText(cvNames[k].slice(0, 7), ox + k * size + size / 2, oy + n * size + 12);
    // leyenda de color
    var lx = ox + n * size + 28;
    for (var y = 0; y < 5 * size; y++) {
      ctx.fillStyle = color(1 - 2 * y / (5 * size)); ctx.fillRect(lx, oy + y, 16, 1.5);
    }
    ctx.fillStyle = SOFT; ctx.textAlign = "left";
    ctx.fillText("1", lx + 22, oy + 4); ctx.fillText("0", lx + 22, oy + 2.5 * size); ctx.fillText("-1", lx + 22, oy + 5 * size - 4);
  }

  function drawPair(ctx) {
    var keys = ["x1", "x2", "x4"], names = ["Ventas", "Costos", "Margen"];
    var ox = 70, oy = 16, cell = 100, gap = 8;
    keys.forEach(function (ky, r) {
      keys.forEach(function (kx, c) {
        var x0 = ox + c * (cell + gap), y0 = oy + r * (cell + gap);
        ctx.fillStyle = "#f7f9fb"; ctx.fillRect(x0, y0, cell, cell);
        ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, cell, cell);
        var dx = cv[kx], dy = cv[ky];
        if (r === c) {
          var bins = 9, counts = [], k;
          for (k = 0; k < bins; k++) counts.push(0);
          dx.forEach(function (v) { counts[Math.min(bins - 1, Math.max(0, Math.floor((v + 3) / 6 * bins)))]++; });
          var cm = Math.max.apply(null, counts);
          counts.forEach(function (n, j) {
            var h = (cell - 10) * n / cm;
            ctx.fillStyle = TEAL; ctx.fillRect(x0 + 3 + j * (cell - 6) / bins, y0 + cell - 2 - h, (cell - 6) / bins - 1, h);
          });
        } else {
          ctx.fillStyle = BLUE; ctx.globalAlpha = 0.75;
          dx.forEach(function (v, j) {
            var px = x0 + 6 + (Math.max(-3, Math.min(3, v)) + 3) / 6 * (cell - 12);
            var py = y0 + cell - 6 - (Math.max(-3, Math.min(3, dy[j])) + 3) / 6 * (cell - 12);
            ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 7); ctx.fill();
          });
          ctx.globalAlpha = 1;
        }
      });
    });
    ctx.fillStyle = INK; ctx.font = FONT; ctx.textBaseline = "middle"; ctx.textAlign = "right";
    names.forEach(function (n, k) { ctx.fillText(n, ox - 8, oy + k * (cell + gap) + cell / 2); });
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    names.forEach(function (n, k) { ctx.fillText(n, ox + k * (cell + gap) + cell / 2, oy + 3 * (cell + gap) + 2); });
  }

  var plots = {
    hist: {
      title: "histplot: histogramas",
      desc: "Gráfico de barras que muestra la distribución de frecuencias de una variable numérica o continua. Divide los datos en intervalos, cuenta cuántos puntos caen en cada uno y representa ese conteo como la altura de las barras.",
      code: "sns.histplot(data=df, x=\"ventas\", bins=14)",
      draw: drawHist
    },
    box: {
      title: "boxplot: diagrama de caja",
      desc: "Representación gráfica estandarizada de la distribución de un conjunto de datos numéricos. La caja marca los cuartiles, la línea central la mediana, los bigotes el rango habitual y los puntos aislados los valores atípicos.",
      code: "sns.boxplot(data=df, x=\"sucursal\", y=\"ventas\")",
      draw: function (ctx) { drawBox(ctx, false); }
    },
    violin: {
      title: "violinplot: diagrama violín",
      desc: "Combina un boxplot con un gráfico de densidad de probabilidad rotado a cada lado. Además de los cuartiles, muestra dónde se concentran más los datos.",
      code: "sns.violinplot(data=df, x=\"sucursal\", y=\"ventas\")",
      draw: function (ctx) { drawBox(ctx, true); }
    },
    heat: {
      title: "heatmap: mapa de calor",
      desc: "Representa los datos en una matriz de colores, donde la intensidad del color indica el valor de la variable. Aquí se usa para ver la correlación entre cinco variables de un negocio.",
      code: "sns.heatmap(df.corr(), annot=True, cmap=\"coolwarm\")",
      draw: drawHeat
    },
    pair: {
      title: "pairplot: diagrama de pares",
      desc: "Genera una cuadrícula de gráficos de dispersión con todas las combinaciones posibles entre variables numéricas (scatterplot matrix). En la diagonal muestra la distribución de cada variable.",
      code: "sns.pairplot(df[[\"ventas\", \"costos\", \"margen\"]])",
      draw: drawPair
    }
  };

  function showPlot(key) {
    var p = plots[key];
    var ctx = setupCanvas(plotCanvas, W, H);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    p.draw(ctx);
    $("#exTitle").textContent = p.title;
    $("#exDesc").textContent = p.desc;
    $("#exCode").textContent = p.code;
    plotCanvas.setAttribute("aria-label", p.title + ", con datos de ejemplo");
  }
  setupTabs($("#exList"), function (tab) { showPlot(tab.getAttribute("data-plot")); }, true);
  showPlot("hist");

  /* ---------- Unidad 4: estilos de Matplotlib ---------- */
  var styleCanvas = $("#styleCanvas");
  var SW = 640, SH = 340;
  var meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"];
  var vals = [42, 58, 51, 73, 66, 88];
  var palette = ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"];
  var themes = {
    "default": { fig: "#ffffff", plot: "#ffffff", grid: null, text: "#000000", spine: "#000000", spines: true },
    "ggplot": { fig: "#ffffff", plot: "#e5e5e5", grid: "#ffffff", text: "#555555", spine: null, spines: false },
    "dark_background": { fig: "#000000", plot: "#000000", grid: null, text: "#ffffff", spine: "#ffffff", spines: true },
    "seaborn-v0_8-whitegrid": { fig: "#ffffff", plot: "#ffffff", grid: "#cccccc", text: "#262626", spine: "#cccccc", spines: true }
  };
  var state = { style: "default", color: palette[0], labels: true, size: 100 };

  var swWrap = $("#swatches");
  palette.forEach(function (c, k) {
    var b = document.createElement("button");
    b.type = "button"; b.style.background = c;
    b.setAttribute("aria-label", "Color " + c);
    b.setAttribute("aria-pressed", String(k === 0));
    b.addEventListener("click", function () {
      state.color = c;
      $$("button", swWrap).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      drawStyle();
    });
    swWrap.appendChild(b);
  });
  $$('input[name="estilo"]').forEach(function (r) {
    r.addEventListener("change", function () { state.style = r.value; drawStyle(); });
  });
  $("#sLabels").addEventListener("change", function (e) { state.labels = e.target.checked; drawStyle(); });
  $("#sSize").addEventListener("input", function (e) { state.size = +e.target.value; drawStyle(); });

  function drawStyle() {
    var th = themes[state.style], s = state.size / 100;
    var ctx = setupCanvas(styleCanvas, SW, SH);
    ctx.fillStyle = "#e9eef4"; ctx.fillRect(0, 0, SW, SH);

    var fw = SW * s, fh = SH * s;
    ctx.save();
    ctx.translate((SW - fw) / 2, (SH - fh) / 2);
    ctx.scale(s, s);
    ctx.fillStyle = th.fig; ctx.fillRect(0, 0, SW, SH);

    var l = 64, r = SW - 28, t = state.labels ? 52 : 24, b = SH - (state.labels ? 64 : 36), max = 100;
    ctx.fillStyle = th.plot; ctx.fillRect(l, t, r - l, b - t);
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.textBaseline = "middle"; ctx.textAlign = "right";
    for (var k = 0; k <= 5; k++) {
      var y = b - (b - t) * k / 5;
      if (th.grid) { ctx.strokeStyle = th.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(r, y); ctx.stroke(); }
      ctx.fillStyle = th.text; ctx.fillText(String(k * 20), l - 8, y);
    }
    var slot = (r - l) / vals.length;
    vals.forEach(function (v, j) {
      var h = (b - t) * v / max, x = l + slot * j + slot * 0.16;
      ctx.fillStyle = state.color; ctx.fillRect(x, b - h, slot * 0.68, h);
      ctx.fillStyle = th.text; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(meses[j], l + slot * (j + 0.5), b + 8);
    });
    if (th.spines) {
      ctx.strokeStyle = th.spine; ctx.lineWidth = 1.2; ctx.strokeRect(l, t, r - l, b - t);
    }
    if (state.labels) {
      ctx.fillStyle = th.text; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.font = 'bold 16px "Bricolage Grotesque", sans-serif';
      ctx.fillText("Ventas mensuales", (l + r) / 2, 30);
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.textBaseline = "middle";
      ctx.fillText("Mes", (l + r) / 2, b + 34);
      ctx.save(); ctx.translate(16, (t + b) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText("Ventas (miles de S/)", 0, 0); ctx.restore();
      // leyenda
      var lx = r - 108, ly = t + 10;
      ctx.fillStyle = th.plot === "#000000" ? "#1a1a1a" : "rgba(255,255,255,.85)";
      ctx.fillRect(lx, ly, 98, 24);
      ctx.fillStyle = state.color; ctx.fillRect(lx + 8, ly + 7, 14, 10);
      ctx.fillStyle = th.text; ctx.textAlign = "left"; ctx.fillText("Ventas", lx + 30, ly + 12);
    }
    ctx.restore();

    var w = (8 * s).toFixed(1).replace(".0", ""), h = (4.25 * s).toFixed(1).replace(".0", "");
    var code = "plt.style.use('" + state.style + "')\n" +
      "fig, ax = plt.subplots(figsize=(" + w + ", " + h + "))\n" +
      "ax.bar(meses, ventas, color='" + state.color + "', label='Ventas')";
    if (state.labels) {
      code += "\nax.set_title('Ventas mensuales')\nax.set_xlabel('Mes')\nax.set_ylabel('Ventas (miles de S/)')\nax.legend()";
    }
    $("#styleCode").textContent = code;
  }
  drawStyle();

  /* Redibujar con las tipografías web ya cargadas */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      drawStyle();
      var sel = $('#exList [aria-selected="true"]');
      if (sel) showPlot(sel.getAttribute("data-plot"));
    });
  }
})();
