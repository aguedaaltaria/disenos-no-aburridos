/*
 * Controlador principal del Hub de Modern UI Showcase.
 * Carga los estilos desde /api/estilos, permite filtrar por nombre o archivo
 * y genera dinámicamente una vista previa de botón para cada estilo.
 */

(function () {
    const contenedorTarjetas = document.getElementById('cards-container');
    const entradaBusqueda = document.getElementById('buscadorEstilos');
    const botonLimpiar = document.getElementById('botonLimpiarBusqueda');

    let listaEstilosCargados = [];

    function limpiarTexto(valorTexto) {
        if (typeof valorTexto !== 'string') {
            return '';
        }
        return valorTexto.trim();
    }

    function convertirNombreArchivoEnClase(nombreArchivo) {
        const nombreLimpio = limpiarTexto(nombreArchivo).toLowerCase();
        const sinExtension = nombreLimpio.replace('.html', '');
        const conGuiones = sinExtension.replace(/[^a-z0-9]+/g, '-');
        const sinGuionesExtremos = conGuiones.replace(/^-+|-+$/g, '');

        if (sinGuionesExtremos === '') {
            return 'muestra-estilo-general';
        }

        return 'muestra-' + sinGuionesExtremos;
    }

    function crearTarjetaEstilo(estiloActual) {
        const nombreVisible = limpiarTexto(estiloActual.nombre);
        const archivoHtml = limpiarTexto(estiloActual.archivo);
        const claseMuestra = convertirNombreArchivoEnClase(archivoHtml);

        let textoTitulo = 'Estilo sin nombre';
        if (nombreVisible !== '') {
            textoTitulo = nombreVisible;
        }

        let textoArchivo = 'sin-archivo.html';
        if (archivoHtml !== '') {
            textoArchivo = archivoHtml;
        }

        const tarjetaArticulo = document.createElement('article');
        tarjetaArticulo.className = 'tarjeta-estilo-hub';

        const cabeceraTarjeta = document.createElement('div');
        cabeceraTarjeta.className = 'cabecera-tarjeta-hub';

        const tituloEstilo = document.createElement('h2');
        tituloEstilo.className = 'nombre-estilo-hub';
        tituloEstilo.textContent = textoTitulo;

        const etiquetaArchivo = document.createElement('span');
        etiquetaArchivo.className = 'etiqueta-archivo-hub';
        etiquetaArchivo.textContent = textoArchivo;

        cabeceraTarjeta.appendChild(tituloEstilo);
        cabeceraTarjeta.appendChild(etiquetaArchivo);

        const zonaVistaPrevia = document.createElement('div');
        zonaVistaPrevia.className = 'zona-vista-previa';

        const etiquetaMuestra = document.createElement('span');
        etiquetaMuestra.className = 'etiqueta-muestra-boton';
        etiquetaMuestra.textContent = 'Vista previa de botón';

        const botonMuestra = document.createElement('button');
        botonMuestra.type = 'button';
        botonMuestra.tabIndex = -1;
        botonMuestra.className = 'boton-muestra-base ' + claseMuestra;
        botonMuestra.textContent = 'Botón ejemplo';

        zonaVistaPrevia.appendChild(etiquetaMuestra);
        zonaVistaPrevia.appendChild(botonMuestra);

        const enlaceExplorar = document.createElement('a');
        enlaceExplorar.href = '/' + textoArchivo;
        enlaceExplorar.className = 'enlace-abrir-estilo';
        enlaceExplorar.textContent = 'Explorar ' + textoTitulo + ' ->';

        tarjetaArticulo.appendChild(cabeceraTarjeta);
        tarjetaArticulo.appendChild(zonaVistaPrevia);
        tarjetaArticulo.appendChild(enlaceExplorar);

        return tarjetaArticulo;
    }

    function mostrarMensajeVacio(textoMensaje) {
        if (!contenedorTarjetas) {
            return;
        }
        contenedorTarjetas.innerHTML = '';

        const parrafoVacio = document.createElement('p');
        parrafoVacio.className = 'mensaje-sin-resultados';
        parrafoVacio.textContent = textoMensaje;
        contenedorTarjetas.appendChild(parrafoVacio);
    }

    function renderizarListaEstilos(estilosParaMostrar) {
        if (!contenedorTarjetas) {
            return;
        }
        contenedorTarjetas.innerHTML = '';

        if (estilosParaMostrar.length === 0) {
            mostrarMensajeVacio('No se encontraron estilos que coincidan con tu búsqueda.');
            return;
        }

        for (let indice = 0; indice < estilosParaMostrar.length; indice += 1) {
            const estiloElemento = estilosParaMostrar[indice];
            const tarjetaGenerada = crearTarjetaEstilo(estiloElemento);
            contenedorTarjetas.appendChild(tarjetaGenerada);
        }
    }

    function aplicarFiltroBusqueda() {
        if (!entradaBusqueda) {
            return;
        }

        const terminoBuscado = limpiarTexto(entradaBusqueda.value).toLowerCase();

        if (terminoBuscado === '') {
            renderizarListaEstilos(listaEstilosCargados);
            return;
        }

        const resultadosFiltrados = [];

        for (let indice = 0; indice < listaEstilosCargados.length; indice += 1) {
            const estiloCandidato = listaEstilosCargados[indice];
            const nombreMinuscula = limpiarTexto(estiloCandidato.nombre).toLowerCase();
            const archivoMinuscula = limpiarTexto(estiloCandidato.archivo).toLowerCase();

            const coincideNombre = nombreMinuscula.indexOf(terminoBuscado) !== -1;
            const coincideArchivo = archivoMinuscula.indexOf(terminoBuscado) !== -1;

            if (coincideNombre || coincideArchivo) {
                resultadosFiltrados.push(estiloCandidato);
            }
        }

        renderizarListaEstilos(resultadosFiltrados);
    }

    if (entradaBusqueda) {
        entradaBusqueda.addEventListener('input', aplicarFiltroBusqueda);
    }

    if (botonLimpiar) {
        botonLimpiar.addEventListener('click', function () {
            if (entradaBusqueda) {
                entradaBusqueda.value = '';
                entradaBusqueda.focus();
            }
            renderizarListaEstilos(listaEstilosCargados);
        });
    }

    fetch('/api/estilos')
        .then(function (respuestaServidor) {
            return respuestaServidor.json();
        })
        .then(function (datosEstilos) {
            if (Array.isArray(datosEstilos)) {
                listaEstilosCargados = datosEstilos;
            } else {
                listaEstilosCargados = [];
            }
            renderizarListaEstilos(listaEstilosCargados);
        })
        .catch(function (errorCarga) {
            console.error('Error al cargar los estilos desde el servidor:', errorCarga);
            mostrarMensajeVacio('No fue posible cargar la lista de estilos en este momento.');
        });
})();