let datosNeumaticos = [];
let resultadosActuales = []; 

// 1. Cargar el JSON
async function cargarDatos() {
  try {
    const response = await fetch('lista-neumaticos.json');
    datosNeumaticos = await response.json();
    
    // Quitamos el primer elemento si es el encabezado
    if (datosNeumaticos.length > 0 && datosNeumaticos[0].A === 'MARCA') {
      datosNeumaticos.shift(); 
    }
    console.log("Datos listos:", datosNeumaticos.length, "neumáticos.");
  } catch (error) {
    console.error("Error al cargar el JSON:", error);
    alert("Error al cargar la lista. Revisá la consola.");
  }
}

// 2. Buscar
async function buscarNeumaticos() {
  const input = document.getElementById('inputMedida');
  const medidaBuscada = input.value.trim().toLowerCase().replace(/\s+/g, '');
  
  const contenedor = document.getElementById('resultados-container');
  const mensajeError = document.getElementById('mensajeNoResultados');
  const btnCopiar = document.getElementById('btnCopiar');

  if (!medidaBuscada) {
    alert("Por favor, ingresá una medida.");
    return;
  }

  if (datosNeumaticos.length === 0) {
    contenedor.innerHTML = '<p class="ayuda">Buscando...</p>';
    await cargarDatos();
  }

  // Filtramos usando la clave "B" (MEDIDA)
  resultadosActuales = datosNeumaticos.filter(item => {
    if (!item.B) return false;
    const medidaJson = item.B.toLowerCase().replace(/\s+/g, '');
    return medidaJson.includes(medidaBuscada);
  });

  contenedor.innerHTML = '';
  mensajeError.style.display = 'none';
  btnCopiar.style.display = 'none';

  if (resultadosActuales.length === 0) {
    mensajeError.style.display = 'block';
    return;
  }

  // Mostrar botón de copiar
  btnCopiar.style.display = 'block';

  // 3. Renderizar las tarjetas
  let html = '';
  
  resultadosActuales.forEach(item => {
    let precioNum = parseFloat(item.D);
    if (isNaN(precioNum)) precioNum = 0;
    
    // --- REDONDEO A LOS MIL ---
    // Dividimos por 1000, redondeamos para arriba con Math.ceil, y multiplicamos por 1000
    const precioRedondeado = Math.ceil(precioNum / 1000) * 1000;
    
    const precioFormateado = new Intl.NumberFormat('es-AR', { 
      maximumFractionDigits: 0 
    }).format(precioRedondeado);

    html += `
      <div class="neumatico-card">
        <div class="neumatico-marca">${item.A || 'S/M'}</div>
        <div class="neumatico-medida">${item.B || '-'}</div>
        <div class="neumatico-precio">$${precioFormateado}</div>
      </div>
    `;
  });

  contenedor.innerHTML = html;
}

// 4. Copiar para WhatsApp
function copiarParaWhatsApp() {
  if (resultadosActuales.length === 0) return;

  let texto = `*PRECIOS EN EFECTIVO (Indicar marca para consultar stock).* \n *Para financiación en cuotas indicar marca y cantidad:*\n\n`;
  
  // Lista de neumáticos con doble salto de línea
  resultadosActuales.forEach(item => {
    const marca = item.A || 'S/M';
    const medida = item.B ? item.B.trim() : '';
    
    let precioNum = parseFloat(item.D);
    if (isNaN(precioNum)) precioNum = 0;
    
    // --- REDONDEO A LOS MIL ---
    const precioRedondeado = Math.ceil(precioNum / 1000) * 1000;
    const precioFormateado = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(precioRedondeado);

    // El \n\n al final es lo que genera el espacio entre renglones
    texto += `${marca} ${medida} $${precioFormateado}\n\n`;
  });

  // Mensaje de servicios
  texto += `*SERVICIOS DE TALLER*\n`;
  texto += `\n*CAMIONETA:*\n`;
  texto += `• Balanceos $10.000 c/u\n`;
  texto += `• Alineado $45.000\n`;
  texto += `• Promo (4 Balanceos + Alineado) $60.000\n`;
  
  texto += `\n*AUTO:*\n`;
  texto += `• Balanceos $8.500\n`;
  texto += `• Alineado $35.000\n`;
  texto += `• Promo (4 Balanceos + Alineado) $45.000\n`;

  texto += `\n*3 CUOTAS SIN INTERÉS:*\n`;
  texto += `• Visa y Mastercard\n`;
  texto += `• Miércoles y Sábados\n`;

  texto += `\n_Grupo Abar Neumáticos_`;

  navigator.clipboard.writeText(texto).then(() => {
    const btn = document.getElementById('btnCopiar');
    const textoOriginal = btn.innerHTML;
    btn.innerHTML = "✅ ¡Copiado!";
    btn.classList.add('copiado');
    
    setTimeout(() => {
      btn.innerHTML = textoOriginal;
      btn.classList.remove('copiado');
    }, 2000);
  }).catch(err => {
    alert("No se pudo copiar. Tu navegador puede no soportarlo.");
  });
}

// 5. Buscar con "Enter" y cargar datos al inicio
document.addEventListener('DOMContentLoaded', () => {
  cargarDatos();

  const input = document.getElementById('inputMedida');
  if (input) {
    input.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') {
        buscarNeumaticos();
      }
    });
  }
});