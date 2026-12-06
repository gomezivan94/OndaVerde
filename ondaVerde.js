const datosIniciales = [
  { nombre: "Semáforo 1 (Inicio)", dist: 0 },
  { nombre: "Semáforo 2", dist: 150 },
  { nombre: "Semáforo 3", dist: 220 },
  { nombre: "Semáforo 4", dist: 180 },
  { nombre: "Semáforo 5", dist: 300 },
  { nombre: "Semáforo 6 (Fin)", dist: 250 }
];

// Cargar las filas iniciales cuando abre la página
document.addEventListener('DOMContentLoaded', () => {
  const tbodyInputs = document.getElementById('inputs-semaforos');
  
  datosIniciales.forEach((d, i) => {
    tbodyInputs.innerHTML += `
      <tr>
        <td><strong>${i + 1}</strong></td>
        <td><input type="text" id="nombre-${i}" value="${d.nombre}"></td>
        <td><input type="number" id="dist-${i}" value="${d.dist}" ${i === 0 ? 'disabled' : ''}></td>
      </tr>
    `;
  });

  document.getElementById('btn-calcular').addEventListener('click', ejecutarCalculo);
});

// Función pura con los cálculos matemáticos
function calcularOffsets(config, semaforos) {
  const { velocidadKmh, ciclo, sentido } = config;
  
  if (isNaN(velocidadKmh) || isNaN(ciclo) || velocidadKmh <= 0 || ciclo <= 0) {
    throw new Error("La velocidad y el ciclo deben ser mayores a 0.");
  }

  const velocidadMs = velocidadKmh / 3.6;

  let distAcumulada = 0;
  const datosBase = semaforos.map((sem, index) => {
    if (index > 0) distAcumulada += sem.distanciaAnterior;
    return {
      nombre: sem.nombre || `Semáforo ${index + 1}`,
      distanciaAcumulada: distAcumulada
    };
  });

  const distanciaTotal = distAcumulada;

  const resultados = datosBase.map((sem) => {
    const distanciaEfectiva = sentido === 'ida' 
      ? sem.distanciaAcumulada 
      : (distanciaTotal - sem.distanciaAcumulada);

    const tiempoViaje = distanciaEfectiva / velocidadMs;
    const offset = tiempoViaje % ciclo;

    return {
      nombre: sem.nombre,
      distanciaAcumulada: Math.round(sem.distanciaAcumulada),
      tiempoViaje: Number(tiempoViaje.toFixed(1)),
      offset: Number(offset.toFixed(1))
    };
  });

  return {
    resumen: {
      velocidadMs: Number(velocidadMs.toFixed(2)),
      distanciaTotal: Math.round(distanciaTotal),
      tiempoTotalViaje: Number((distanciaTotal / velocidadMs).toFixed(1))
    },
    semaforos: resultados
  };
}

// Leer el formulario y mostrar resultados en pantalla
function ejecutarCalculo() {
  const errorDiv = document.getElementById('mensaje-error');
  errorDiv.textContent = '';

  try {
    const config = {
      velocidadKmh: parseFloat(document.getElementById('velocidad').value),
      ciclo: parseFloat(document.getElementById('ciclo').value),
      sentido: document.getElementById('sentido').value
    };

    const semaforos = [];
    for (let i = 0; i < 6; i++) {
      semaforos.push({
        nombre: document.getElementById(`nombre-${i}`).value,
        distanciaAnterior: parseFloat(document.getElementById(`dist-${i}`).value) || 0
      });
    }

    const data = calcularOffsets(config, semaforos);

    document.getElementById('panel-resultados').style.display = 'block';
    document.getElementById('resumen-texto').innerHTML = `
      <strong>Distancia total:</strong> ${data.resumen.distanciaTotal} m | 
      <strong>Velocidad:</strong> ${data.resumen.velocidadMs} m/s | 
      <strong>Tiempo total de recorrido:</strong> ${data.resumen.tiempoTotalViaje} s
    `;

    const tbodyRes = document.getElementById('tabla-resultados');
    tbodyRes.innerHTML = '';
    data.semaforos.forEach(s => {
      tbodyRes.innerHTML += `
        <tr>
          <td><strong>${s.nombre}</strong></td>
          <td>${s.distanciaAcumulada} m</td>
          <td>${s.tiempoViaje} s</td>
          <td><span class="badge-offset">${s.offset} s</span></td>
        </tr>
      `;
    });

  } catch (err) {
    errorDiv.textContent = err.message;
    document.getElementById('panel-resultados').style.display = 'none';
  }
}
