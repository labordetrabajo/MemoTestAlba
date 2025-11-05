//ajustes

let ajustes = {
  jugadores: 1,
  tiempoTurno: 60,
  sfx: true,
  volumen: 0.5
};

const coloresJugadores = {
  1: { color: '#e53935', emoji: '🔴' },
  2: { color: '#1e88e5', emoji: '🔵' },
  3: { color: '#43a047', emoji: '🟢' },
  4: { color: '#fdd835', emoji: '🟡' }
};


let puntajes = [];

function mostrarJuego() {
  document.getElementById('menuInicio').classList.add('mensaje-oculto');
  document.getElementById('menuAjustes').classList.add('mensaje-oculto');
  document.getElementById('contenedorJuego').classList.remove('mensaje-oculto');

  // Mostrar el span del tiempo y la tabla de puntajes
  document.getElementById('limite').classList.remove('mensaje-oculto');
  document.getElementById('tablaPuntajes').classList.remove('mensaje-oculto');

  iniciarJuego();
}

function mostrarAjustes() {
  document.getElementById('menuInicio').classList.add('mensaje-oculto');
  document.getElementById('menuAjustes').classList.remove('mensaje-oculto');
}

function volverAlMenu() {
  document.getElementById('menuAjustes').classList.add('mensaje-oculto');
  document.getElementById('menuInicio').classList.remove('mensaje-oculto');
   document.getElementById('limite').classList.remove('mensaje-oculto');
  mostrarConfiguracionActual();
}

function guardarAjustes() {
  ajustes.tiempoTurno = parseInt(document.getElementById('tiempoTurno').value);
  ajustes.sfx = document.getElementById('sfx').checked;
  ajustes.volumen = parseFloat(document.getElementById('volumen').value);

  reproducirSonido('match');

  volverAlMenu();
}

// sistema de turnos

let jugadorActual = 1;
let tiempoRestante = 0;
let intervaloTurno = null;

function mostrarTurno() {
  const turnoDiv = document.getElementById('turnoActual');
  turnoDiv.classList.remove('mensaje-oculto');

  const colores = ['rojo', 'azul', 'verde', 'amarillo'];
  const color = colores[jugadorActual - 1];
  turnoDiv.innerHTML = `Jugador <span style="color:${colorMap(color)};">${jugadorActual}</span>`;
}

function colorMap(nombre) {
  return {
    rojo: '#e53935',
    azul: '#1e88e5',
    verde: '#43a047',
    amarillo: '#fdd835'
  }[nombre] || 'white';
}


//sfx

function reproducirSonido(tipo) {
  if (!ajustes.sfx) return;

  let audio;
  switch (tipo) {
    case 'click':
      audio = document.getElementById('sonidoClick');
      break;
    case 'match':
      audio = document.getElementById('sonidoMatch');
      break;
    case 'error':
      audio = document.getElementById('sonidoError');
      break;
  }

  if (audio) {
    audio.volume = ajustes.volumen;
    audio.currentTime = 0;
    audio.play();
  }
}

//desbloquear audio

document.addEventListener('click', desbloquearAudio, { once: true });

function desbloquearAudio() {
  const audio = document.getElementById('sonidoClick');
  if (audio) {
    audio.volume = 0;
    audio.play().then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = ajustes.volumen; // restaurar volumen real
      console.log("Audio desbloqueado ✅");
    }).catch(err => {
      console.warn("Error al desbloquear audio:", err);
    });
  }
}

// menu principal
function mostrarConfiguracionActual() {
  const configDiv = document.getElementById('configActual');
  configDiv.innerHTML = `
    🎮 ${ajustes.jugadores} Jugador${ajustes.jugadores > 1 ? 'es' : ''}
    <br>
    ⏲️ ${ajustes.tiempoTurno}s por turno
  `;
}


//juego memotest

const emojis = ['alba.png', 'alba.png', 'diseño.png', 'diseño.png', 'frentes.png', 'frentes.png', 'abalatex.png', 'abalatex.png', 'lavable.png', 'lavable.png', 'interiormate.png', 
  'interiormate.png', 'pizarrones.png', 
  'pizarrones.png', 'piletas.png', 'piletas.png', 'pisos.png', 'pisos.png', 'oxido.png', 'oxido.png', 'constructor.png', 'constructor.png', 'altatemperatura.png', 'altatemperatura.png'];
let cartas = [];
let primera = null;
let segunda = null;
let bloquear = false;
let tiempoLimite = 60;
let intervalo;
let juegoTerminado = false;

function iniciarJuego() {
  mostrarConfiguracionActual();
  const grid = document.getElementById('grid');
  const mensajeFinal = document.getElementById('mensajeFinal');

  grid.innerHTML = '';
  mensajeFinal.classList.add('mensaje-oculto');
  mensajeFinal.innerHTML = '';

  puntajes = [];
for (let i = 1; i <= ajustes.jugadores; i++) {
  puntajes.push({ jugador: i, puntos: 0 });
}
actualizarTablaPuntajes();

  cartas = [...emojis].sort(() => Math.random() - 0.5);
  primera = null;
  segunda = null;
  bloquear = false;
  tiempo = 0;
  juegoTerminado = false;

  clearInterval(intervalo);
  intervalo = setInterval(actualizarTiempo, 1000);

  cartas.forEach((emoji, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.valor = emoji;
    card.dataset.index = i;
    card.textContent = '';
    card.addEventListener('click', manejarClick);
    grid.appendChild(card);

    jugadorActual = 1;

if (ajustes.jugadores == 1) {
  tiempoLimite = ajustes.tiempoTurno;
tiempoRestante = tiempoLimite;
document.getElementById('limite').textContent = `⏳ Tiempo: ${tiempoRestante}s`;

}

if (ajustes.jugadores > 1) {
  tiempoLimite = ajustes.tiempoTurno;
  mostrarTurno();
  iniciarTurno();
} else {
  document.getElementById('turnoActual').classList.add('mensaje-oculto');
  tiempoLimite = 60; // tiempo en segundos
}

  });
}

function manejarClick(e) {
  const card = e.currentTarget;

  if (
    bloquear ||
    juegoTerminado ||
    card.classList.contains('flipped') ||
    card.classList.contains('matched')
  ) return;

  reproducirSonido('click');

if (card.dataset.valor.endsWith('.jpg') || card.dataset.valor.endsWith('.png')) {
  card.innerHTML = `<img src="img/${card.dataset.valor}" alt="" style="width:100%; height:100%; object-fit:cover;">`;
} else {
  card.textContent = card.dataset.valor;
}


  if (!primera) {
    primera = card;
  } else {
    segunda = card;
    bloquear = true;

    if (primera.dataset.valor === segunda.dataset.valor) {
      primera.classList.add('matched');
      segunda.classList.add('matched');
      puntajes[jugadorActual - 1].puntos++;
      actualizarTablaPuntajes();
      reproducirSonido('match');
      reiniciarTurno();
      verificarVictoria();

      if (ajustes.jugadores > 1) {
        setTimeout(() => {
            reiniciarTurno();
        }, 500);
      }

    } else {
      reproducirSonido('error');
      setTimeout(() => {
        primera.innerHTML = '';
        segunda.innerHTML = '';
        primera.classList.remove('flipped');
        segunda.classList.remove('flipped');
        reiniciarTurno();

        if (ajustes.jugadores > 1) {
          siguienteTurno();
        }
      }, 800);
    }
  }
}



function confirmarSalir() {
  document.getElementById('confirmacionSalir').classList.remove('mensaje-oculto');
}

function cerrarConfirmacionSalir() {
  document.getElementById('confirmacionSalir').classList.add('mensaje-oculto');
}

function salirAlMenu() {
  reproducirSonido('click'); // opcional
  clearInterval(intervalo);
  juegoTerminado = true;

  document.getElementById('confirmacionSalir').classList.add('mensaje-oculto');
  document.getElementById('contenedorJuego').classList.add('mensaje-oculto');
  document.getElementById('menuInicio').classList.remove('mensaje-oculto');

  // Ocultar el span del tiempo y la tabla de puntajes al salir
  document.getElementById('limite').classList.add('mensaje-oculto');
  document.getElementById('tablaPuntajes').classList.add('mensaje-oculto');
}



function iniciarTurno() {
  tiempoRestante = ajustes.tiempoTurno;
  document.getElementById('limite').textContent = `⏳ Tiempo: ${tiempoRestante}s`;
  clearInterval(intervalo);
  intervalo = setInterval(actualizarTiempo, 1000);
}

function siguienteTurno() {
  clearInterval(intervalo);
  jugadorActual++;
  if (jugadorActual > ajustes.jugadores) jugadorActual = 1;
  mostrarTurno();
  iniciarTurno();
}


function reiniciarTurno() {
  primera = null;
  segunda = null;
  bloquear = false;
}

function actualizarTiempo() {
  if (ajustes.jugadores == 1) {
    tiempoRestante--;
    document.getElementById('limite').textContent = `⏳ Tiempo: ${tiempoRestante}s`;

    if (tiempoRestante <= 0) {
      clearInterval(intervalo);
      juegoTerminado = true;
      mostrarMensajeFinal('⏳ <strong>¡Se acabó el tiempo!</strong>');
    }
  } else {
    // multijugador
    document.getElementById('limite').textContent = `⏳ Tiempo: ${tiempoRestante}s`;

    if (tiempoRestante <= 0) {
      siguienteTurno();
    } else {
      tiempoRestante--;
    }
  }
}


function actualizarTablaPuntajes() {
  const lista = document.getElementById('listaPuntajes');
  lista.innerHTML = '';

  // Copiar y ordenar por puntaje descendente
  const puntajesOrdenados = [...puntajes].sort((a, b) => b.puntos - a.puntos);

  puntajesOrdenados.forEach(p => {
    const li = document.createElement('li');

    const infoColor = coloresJugadores[p.jugador] || { emoji: '', color: 'white' };

    li.innerHTML = `<span style="color: ${infoColor.color}; font-weight: bold;">${infoColor.emoji} ${p.jugador}</span> - ${p.puntos}p`;

    lista.appendChild(li);
  });
}




function verificarVictoria() {
  const todas = document.querySelectorAll('.card');
  const todasEmparejadas = Array.from(todas).every(card => card.classList.contains('matched'));
  if (todasEmparejadas) {
    clearInterval(intervalo);
    juegoTerminado = true;

  if (ajustes.jugadores > 1) {
    const maxPuntos = Math.max(...puntajes.map(p => p.puntos));
    const ganadores = puntajes.filter(p => p.puntos === maxPuntos);

  if (ganadores.length === 1) {
    const ganador = ganadores[0];
    mostrarMensajeFinal(`🎉 <strong>¡Jugador ${ganador.jugador} gana!</strong><br>Puntaje: ${ganador.puntos}`);
  } else {
    mostrarMensajeFinal(`🤝 <strong>¡Empate!</strong><br>Puntaje: ${maxPuntos}p`);
  }
}

  }
}


function mostrarMensajeFinal(texto) {
  const mensajeFinal = document.getElementById('mensajeFinal');
  mensajeFinal.innerHTML = `
    <div class="cerrar" onclick="cerrarMensajeFinal()">✖</div>
    ${texto}
    <p style="margin-top:20px; font-size:18px;">Toca la pantalla para volver</p>
  `;
  mensajeFinal.classList.remove('mensaje-oculto');

  // 🟢 Capturar clic en todo el fondo
  mensajeFinal.addEventListener('click', volverAlMenuDesdeFinal, { once: true });
}

function cerrarMensajeFinal() {
  const mensaje = document.getElementById('mensajeFinal');
  if (!mensaje.classList.contains('mensaje-oculto')) {
    mensaje.classList.add('mensaje-oculto');
  }
}


document.addEventListener('DOMContentLoaded', iniciarJuego);
const botonesJugadores = document.querySelectorAll('.jugador-btn');
botonesJugadores.forEach(btn => {
  btn.addEventListener('click', () => {
    botonesJugadores.forEach(b => b.classList.remove('seleccionado'));
    btn.classList.add('seleccionado');
    
    ajustes.jugadores = parseInt(btn.dataset.jugadores);

    // Actualizar tiempo por turno automáticamente según jugadores
    const tiempoInput = document.getElementById('tiempoTurno');
    if (ajustes.jugadores === 1) {
      ajustes.tiempoTurno = 60;
      tiempoInput.value = 60;
    } else {
      ajustes.tiempoTurno = 10;
      tiempoInput.value = 10;
    }
  });
});

document.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    reproducirSonido('click');
  });
});

  function volverAlMenuDesdeFinal() {
  cerrarMensajeFinal();
  salirAlMenu();
}