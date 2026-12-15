/* Multimpresos — vista previa: catálogo y armador de presupuesto */

(function () {
  'use strict';

  var WA = 'https://wa.me/5493513506070?text=';
  var LISTAS = {
    workbook: 'lista del 2 de noviembre de 2026',
    stamps: 'lista de sellos del 15 de septiembre de 2025',
    ploteo: 'lista de ploteo 2026'
  };
  var LINEAS = [
    'papelería comercial',
    'impresiones y anillados',
    'cartelería',
    'stickers e imanes',
    'sellos',
    'placas y homenajes',
    'ropa'
  ];
  var GRUPOS = { sale: 'Opciones', add_on: 'Adicionales', discount: 'Descuentos por cantidad' };
  var UNIDADES = {
    unit: 'por unidad o por cantidad',
    set: 'por juego de talonarios',
    square_meter: 'por metro cuadrado',
    linear_meter: 'por metro lineal'
  };

  var datos = window.CATALOGO || [];

  function texto(valor) {
    var nodo = document.createElement('span');
    nodo.textContent = valor;
    return nodo;
  }

  function pesos(valor) {
    return '$' + valor.toLocaleString('es-AR');
  }

  function lista(familia) {
    return LISTAS[familia.lista] || '[A completar: fecha de la lista de precios]';
  }

  function plazo(dias) {
    if (dias === null || dias === undefined) return '';
    if (Array.isArray(dias)) return dias[0] + ' a ' + dias[1] + ' días hábiles';
    if (dias === 0) return 'en el día';
    if (dias === 1) return '1 día hábil';
    return dias + ' días hábiles';
  }

  function porLinea() {
    var mapa = {};
    datos.forEach(function (familia) {
      (mapa[familia.linea] = mapa[familia.linea] || []).push(familia);
    });
    return LINEAS.filter(function (linea) { return mapa[linea]; }).map(function (linea) {
      return { linea: linea, familias: mapa[linea] };
    });
  }

  function fila(item, familia) {
    var tr = document.createElement('tr');
    var td = document.createElement('td');
    td.textContent = item.label;
    tr.appendChild(td);

    var precio = document.createElement('td');
    if (item.precio !== null) {
      precio.textContent = pesos(item.precio);
    } else {
      precio.appendChild(texto('a consultar'));
      precio.firstChild.className = 'falta';
    }
    tr.appendChild(precio);

    var dias = document.createElement('td');
    dias.textContent = plazo(item.dias);
    tr.appendChild(dias);

    if (familia.unidad !== 'unit' && item.kind === 'sale') tr.title = UNIDADES[familia.unidad];
    return tr;
  }

  function tabla(familia, kind) {
    var items = familia.items.filter(function (item) { return item.kind === kind; });
    if (!items.length) return null;

    var tabla = document.createElement('table');
    tabla.className = 'tabla';

    var caption = document.createElement('caption');
    caption.textContent = GRUPOS[kind] + ' · precio de lista, ' + lista(familia);
    tabla.appendChild(caption);

    var thead = document.createElement('thead');
    thead.innerHTML = '<tr><th>Detalle</th><th>Precio de lista</th><th>Plazo habitual</th></tr>';
    tabla.appendChild(thead);

    var tbody = document.createElement('tbody');
    items.forEach(function (item) { tbody.appendChild(fila(item, familia)); });
    tabla.appendChild(tbody);
    return tabla;
  }

  function tarjeta(familia) {
    var detalle = document.createElement('details');
    detalle.className = 'fam';
    detalle.id = familia.slug;

    var resumen = document.createElement('summary');
    resumen.appendChild(texto(familia.label));
    detalle.appendChild(resumen);

    if (familia.lead) {
      var lead = document.createElement('p');
      lead.className = 'fam__lead';
      lead.textContent = familia.lead;
      detalle.appendChild(lead);
    }

    var specs = document.createElement('ul');
    specs.className = 'fam__specs';

    function spec(titulo, valor) {
      var li = document.createElement('li');
      var b = document.createElement('b');
      b.textContent = titulo + ': ';
      li.appendChild(b);
      li.appendChild(texto(valor));
      specs.appendChild(li);
    }

    if (familia.medida) spec('Medida estándar', familia.medida);
    if (familia.papeles.length) spec('Papeles', familia.papeles.join(' · '));
    if (UNIDADES[familia.unidad]) spec('Se cotiza', UNIDADES[familia.unidad]);
    familia.notas.forEach(function (nota) {
      if (nota.k === 'lead_time') return spec('Plazo', nota.t);
      var li = document.createElement('li');
      li.textContent = nota.t;
      specs.appendChild(li);
    });
    if (specs.children.length) detalle.appendChild(specs);

    if (!familia.items.length) {
      var falta = document.createElement('p');
      falta.className = 'falta';
      falta.textContent = '[A completar: precios, materiales y plazos de ' + familia.label + ']';
      detalle.appendChild(falta);
    }

    ['sale', 'add_on', 'discount'].forEach(function (kind) {
      var t = tabla(familia, kind);
      if (!t) return;
      var caja = document.createElement('div');
      caja.className = 'tabla-caja';
      caja.appendChild(t);
      detalle.appendChild(caja);
    });

    var pedir = document.createElement('p');
    pedir.style.margin = '18px 0 0';
    var enlace = document.createElement('a');
    enlace.className = 'btn btn--solid';
    enlace.href = 'presupuesto.html?f=' + familia.slug;
    enlace.textContent = 'Pedir presupuesto de ' + familia.label.toLowerCase();
    pedir.appendChild(enlace);
    detalle.appendChild(pedir);

    return detalle;
  }

  function pintarCatalogo(destino) {
    porLinea().forEach(function (grupo) {
      var seccion = document.createElement('section');
      seccion.className = 'linea';
      seccion.id = 'linea-' + grupo.linea.replace(/\s+/g, '-');

      var wrap = document.createElement('div');
      wrap.className = 'wrap';

      var titulo = document.createElement('h2');
      titulo.textContent = grupo.linea.charAt(0).toUpperCase() + grupo.linea.slice(1);
      wrap.appendChild(titulo);

      grupo.familias.forEach(function (familia) { wrap.appendChild(tarjeta(familia)); });
      seccion.appendChild(wrap);
      destino.appendChild(seccion);
    });

    if (location.hash) {
      var abrir = document.getElementById(location.hash.slice(1));
      if (abrir && abrir.tagName === 'DETAILS') {
        abrir.open = true;
        abrir.scrollIntoView();
      }
    }
  }

  function opcion(valor, etiqueta) {
    var option = document.createElement('option');
    option.value = valor;
    option.textContent = etiqueta;
    return option;
  }

  function armarPresupuesto(form) {
    var selFamilia = form.querySelector('[name="familia"]');
    var selItem = form.querySelector('[name="item"]');
    var resumen = document.getElementById('resumen');
    var enviar = document.getElementById('enviar');

    porLinea().forEach(function (grupo) {
      var optgroup = document.createElement('optgroup');
      optgroup.label = grupo.linea;
      grupo.familias.forEach(function (familia) {
        optgroup.appendChild(opcion(familia.slug, familia.label));
      });
      selFamilia.appendChild(optgroup);
    });

    function familiaActual() {
      return datos.filter(function (f) { return f.slug === selFamilia.value; })[0];
    }

    function itemActual() {
      var familia = familiaActual();
      if (!familia) return null;
      return familia.items.filter(function (i) { return i.id === selItem.value; })[0] || null;
    }

    function pintarItems() {
      selItem.innerHTML = '';
      var familia = familiaActual();
      selItem.appendChild(opcion('', familia && familia.items.length ? 'No sé / que me asesoren' : 'A consultar'));
      if (!familia) return;
      ['sale', 'add_on'].forEach(function (kind) {
        var items = familia.items.filter(function (i) { return i.kind === kind; });
        if (!items.length) return;
        var optgroup = document.createElement('optgroup');
        optgroup.label = GRUPOS[kind];
        items.forEach(function (item) { optgroup.appendChild(opcion(item.id, item.label)); });
        selItem.appendChild(optgroup);
      });
    }

    function mensaje() {
      var familia = familiaActual();
      var item = itemActual();
      var lineas = ['Hola Multimpresos, quiero un presupuesto.'];
      if (familia) lineas.push('Producto: ' + familia.label);
      if (item) {
        lineas.push('Opción: ' + item.label);
        if (item.precio !== null) {
          lineas.push('Precio de lista que vi en la web: ' + pesos(item.precio) + ' (' + lista(familia) + ')');
        }
      }
      ['medida', 'cantidad', 'notas'].forEach(function (campo) {
        var valor = form.querySelector('[name="' + campo + '"]').value.trim();
        if (!valor) return;
        lineas.push(campo.charAt(0).toUpperCase() + campo.slice(1) + ': ' + valor);
      });
      lineas.push('(Consulta armada desde la vista previa del sitio)');
      return lineas.join('\n');
    }

    function refrescar() {
      var cuerpo = mensaje();
      resumen.textContent = cuerpo;
      enviar.href = WA + encodeURIComponent(cuerpo);
    }

    selFamilia.addEventListener('change', function () { pintarItems(); refrescar(); });
    form.addEventListener('input', refrescar);
    form.addEventListener('submit', function (evento) { evento.preventDefault(); });

    var pedida = new URLSearchParams(location.search).get('f');
    if (pedida && datos.some(function (f) { return f.slug === pedida; })) selFamilia.value = pedida;
    pintarItems();
    refrescar();
  }

  var catalogo = document.getElementById('catalogo');
  if (catalogo) pintarCatalogo(catalogo);

  var form = document.getElementById('armador');
  if (form) armarPresupuesto(form);
})();
