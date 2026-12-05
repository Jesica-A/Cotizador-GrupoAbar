let datosNeumaticos = [];
let resultadosActuales = []; 

// 1. Cargar el JSON
async function cargarDatos() {
  try {
    const response = await fetch('lista-neumaticos.json');
    datosNeumaticos = await response.json();
    
    if (datosNeumaticos.length > 0 && datosNeumaticos[0].Codigo === 'Codigo') {
      datosNeumaticos.shift(); 
    }
    console.log("Datos listos:", datosNeumaticos.length, "neumáticos.");
  } catch (error) {
    console.error("Error al cargar el JSON:", error);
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

  resultadosActuales = datosNeumaticos.filter(item => {
    if (!item.MEDIDA) return false;
    const medidaJson = item.MEDIDA.toLowerCase().replace(/\s+/g, '');
    return medidaJson.includes(medidaBuscada);
  });

  contenedor.innerHTML = '';
  mensajeError.style.display = 'none';
  btnCopiar.style.display = 'none';

  if (resultadosActuales.length === 0) {
    mensajeError.style.display = 'block';
    return;
  }

  btnCopiar.style.display = 'block';

  // 3. Renderizar tarjetas
  let html = '';
  
  resultadosActuales.forEach(item => {
    const clavePrecio = Object.keys(item).find(k => k.toUpperCase().includes('EFECTIVO'));
    const precioRaw = clavePrecio ? item[clavePrecio] : 0;
    
    // --- SOLUCIÓN ACÁ ---
    const precioLimpio = String(precioRaw).replace(/[$\s,]/g, '');
    let precioNum = parseFloat(precioLimpio);
    if (isNaN(precioNum)) precioNum = 0;
    // --------------------
    
    const precioRedondeado = Math.ceil(precioNum / 1000) * 1000;
    const precioFormateado = new Intl.NumberFormat('es-AR', { 
      maximumFractionDigits: 0 
    }).format(precioRedondeado);

    html += `
      <div class="neumatico-card">
        <div class="neumatico-codigo">${item.Codigo || ''}</div>
        <div class="neumatico-marca">${item.MARCA || 'S/M'}</div>
        <div class="neumatico-medida">${item.MEDIDA || '-'}</div>
        <div class="neumatico-linea">${item.Linea || item.Línea || ''}</div>
        <div class="neumatico-precio">$${precioFormateado}</div>
      </div>
    `;
  });

  contenedor.innerHTML = html;
}

// 4. Copiar para WhatsApp
function copiarParaWhatsApp() {
  if (resultadosActuales.length === 0) return;

  let texto = `*Neumáticos disponibles:*\n\n`;
  
  resultadosActuales.forEach(item => {
    const marca = item.MARCA || 'S/M';
    const medida = item.MEDIDA ? item.MEDIDA.trim() : '';
    
    const clavePrecio = Object.keys(item).find(k => k.toUpperCase().includes('EFECTIVO'));
    const precioRaw = clavePrecio ? item[clavePrecio] : 0;
    
    // --- SOLUCIÓN ACÁ ---
    const precioLimpio = String(precioRaw).replace(/[$\s,]/g, '');
    let precioNum = parseFloat(precioLimpio);
    if (isNaN(precioNum)) precioNum = 0;
    // --------------------
    
    const precioRedondeado = Math.ceil(precioNum / 1000) * 1000;
    const precioFormateado = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(precioRedondeado);

    texto += `${marca} ${medida} $${precioFormateado}\n\n`;
  });

  texto += `*SERVICIOS DE TALLER*\n`;
  texto += `\n*CAMIONETA:*\n`;
  texto += `• Balanceos $10.000 c/u\n`;
  texto += `• Alineado $45.000\n`;
  texto += `• Promo (4 Balanceos + Alineado) $60.000\n`;
  
  texto += `\n*AUTO:*\n`;
  texto += `• Balanceos $8.500\n`;
  texto += `• Alineado $35.000\n`;
  texto += `• Promo (4 Balanceos + Alineado) $45.000\n`;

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
