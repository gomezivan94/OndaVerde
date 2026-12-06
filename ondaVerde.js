
// Cargar la página
document.addEventListener('DOMContentLoaded', () => {
  const tbodyInputs = document.getElementById('inputs-semaforos');

  // Agregar el primer semáforo automáticamente
  agregarSemaforo('Semáforo 1 (Inicio)', 0);

  // Botón para agregar semáforos
  document.getElementById('btn-agregar-semaforo').addEventListener('click', () => {
    const cantidad = tbodyInputs.children.length + 1;

    agregarSemaforo(`Semáforo ${cantidad}`, 100);
  });

  // Botón para calcular
  document.getElementById('btn-calcular').addEventListener('click', ejecutarCalculo);
});


// Función para agregar una nueva fila
function agregarSemaforo(nombre, distancia) {
  const tbodyInputs = document.getElementById('inputs-semaforos');
  const index = tbodyInputs.children.length;

  tbodyInputs.insertAdjacentHTML('beforeend', `
    <tr>
      <td><strong>${index + 1}</strong></td>
      <td>
        <input type="text" id="nombre-${index}" value="${nombre}">
      </td>
      <td>
        <input type="number" id="dist-${index}" value="${distancia}" min="0"
        ${index === 0 ? 'disabled' : ''}>
      </td>
    </tr>
  `);
}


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


// Leer el formulario y mostrar resultados
function ejecutarCalculo() {
  const errorDiv = document.getElementById('mensaje-error');
  errorDiv.textContent = '';

  try {
    const config = {
      velocidadKmh: parseFloat(document.getElementById('velocidad').value),
      ciclo: parseFloat(document.getElementById('ciclo').value),
      sentido: document.getElementById('sentido').value
    };

    const tbodyInputs = document.getElementById('inputs-semaforos');
    const cantidadSemaforos = tbodyInputs.children.length;

    const semaforos = [];

    for (let i = 0; i < cantidadSemaforos; i++) {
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
