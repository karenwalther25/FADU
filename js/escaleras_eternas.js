let canvas;
let ctx;

// variables del juego
let puntos = 0;
let vidas = 5;
let piso = 0;
let juegoActivo = true;
let pausado = false;
let intervaloJuego = null;

// control de movimiento
let teclaIzquierda = false;
let teclaDerecha = false;

// Sonidos
let sonidoCafe = new Audio("aud/positivo.mp3");
let sonidoObstaculo = new Audio("aud/negativo.mp3");
let sonidoEnemigo = new Audio("aud/negativo.mp3");
let sonidoFondo = new Audio("aud/murmullo.wav");
let musicaFondo = new Audio("aud/musica.mp3");
let audioEsquivar = new Audio("aud/esquivar.mp3");

musicaFondo.volume = 1;
sonidoFondo.loop = true;
musicaFondo.loop = true;

// imágenes
let imgPersonaje = new Image();
let imgCafe = new Image();
let imgCarpeta = new Image();
let imgEscuadra = new Image();
let imgCutter = new Image();
let imgPintura = new Image();
let imgArquitectura = new Image();
let imgGrafico = new Image();
let imgIndumentaria = new Image();
let imgPaisajismo = new Image();
let imgFondo = new Image();
let imgGano = new Image();
let imgPerdio = new Image();

// personaje con sprite
let personaje = new Personaje(175, 580, 100, 100, imgPersonaje);

// objetos
let cafe = new Obstaculo(200, -200, 56, 80, imgCafe, "cafe");
let carpeta = new Obstaculo(200, -400, 57, 80, imgCarpeta, "obstaculo");
let escuadra = new Obstaculo(200, -600, 79, 80, imgEscuadra, "obstaculo");
let cutter = new Obstaculo(200, -800, 80, 59, imgCutter, "obstaculo");
let pintura = new Obstaculo(200, -1000, 80, 80, imgPintura, "obstaculo");

// enemigos
let enemigoUno = new Enemigo(50, -300, 128, 128, imgArquitectura);
let enemigoDos = new Enemigo(200, -700, 128, 128, imgGrafico);
let enemigoTres = new Enemigo(100, -900, 128, 128, imgIndumentaria);
let enemigoCuatro = new Enemigo(250, -1200, 128, 128, imgPaisajismo);

// animación
let spriteColumna = 0;
let columnasTotales = 4;
let animacionVelocidad = 4;
let contadorFrames = 0;

// fondo
let posFondo = 0;
let velocidadFondo = 3;

// ======== FUNCIONES =========

function Obstaculo(x, y, ancho, alto, img, tipo) {
  this.img = img;
  this.x = x;
  this.y = y;
  this.ancho = ancho;
  this.alto = alto;
  this.tipo = tipo;
  this.puntuado = false;

  this.dibujar = function () {
    ctx.drawImage(this.img, this.x, this.y, this.ancho, this.alto);
  };

  this.caer = function () {
    let velocidad = 5 + piso * 0.5;
    if (this.y < 850) this.y += velocidad;
    else this.sortear();
  };

  this.sortear = function () {
    const separacionMinima = 300 + piso * 50;
    this.x = Math.floor(Math.random() * (canvas.width - this.ancho - 60)) + 30;
    this.y = -Math.floor(Math.random() * separacionMinima) - 200;
    this.puntuado = false;
  };

  this.colisionar = function () {
    const colision =
      this.x < personaje.x + personaje.ancho &&
      this.x + this.ancho > personaje.x &&
      this.y < personaje.y + personaje.alto &&
      this.y + this.alto > personaje.y;

    if (colision) {
      if (this.tipo === "cafe") {
        puntos += 1;
        sonidoCafe.currentTime = 0;
        sonidoCafe.play();
        actualizarPiso();
      } else {
        puntos -= 1;
        sonidoObstaculo.currentTime = 0;
        sonidoObstaculo.play();
        if (puntos < 0) puntos = 0;
      }
      this.sortear();
    }
  };
}

function Personaje(x, y, ancho, alto, img) {
  this.x = x;
  this.y = y;
  this.ancho = ancho;
  this.alto = alto;
  this.img = img;

  this.mover = function () {
    if (teclaIzquierda) this.x = Math.max(0, this.x - 10);
    if (teclaDerecha)
      this.x = Math.min(canvas.width - this.ancho, this.x + 10);
  };

  this.dibujar = function () {
    contadorFrames++;
    if (contadorFrames >= animacionVelocidad) {
      spriteColumna = (spriteColumna + 1) % columnasTotales;
      contadorFrames = 0;
    }

    const frameAncho = this.img.width / columnasTotales;
    ctx.drawImage(
      this.img,
      spriteColumna * frameAncho,
      0,
      frameAncho,
      this.img.height,
      this.x,
      this.y,
      this.ancho,
      this.alto
    );
  };
}

function Enemigo(x, y, ancho, alto, img) {
  this.img = img;
  this.x = x;
  this.y = y;
  this.ancho = ancho;
  this.alto = alto;
  this.puntuado = false;
  this.spriteColumna = 0;
  this.columnasTotales = 4;
  this.frameCount = 0;
  this.animacionVelocidad = 6;

  this.caer = function () {
    let velocidad = 4 + piso * 0.7;
    if (this.y < 850) this.y += velocidad;
    else this.sortear();
  };

  this.sortear = function () {
    const separacionMinima = 400 + piso * 80;
    this.x = Math.floor(Math.random() * (canvas.width - this.ancho - 60)) + 30;
    this.y = -Math.floor(Math.random() * separacionMinima) - 300;
    this.puntuado = false;
  };

  this.colisionar = function () {
    const colision =
      this.x < personaje.x + personaje.ancho &&
      this.x + this.ancho > personaje.x &&
      this.y < personaje.y + personaje.alto &&
      this.y + this.alto > personaje.y;

    if (colision) {
      vidas--;
      sonidoEnemigo.currentTime = 0;
      sonidoEnemigo.play();
      this.sortear();
      this.puntuado = true;
    }
  };

  this.evadir = function () {
    if (!this.puntuado && this.y > personaje.y + personaje.alto) {
      puntos += 2;
      audioEsquivar.play();
      this.puntuado = true;
      actualizarPiso();
    }
  };

  this.dibujar = function () {
    this.frameCount++;
    if (this.frameCount >= this.animacionVelocidad) {
      this.spriteColumna = (this.spriteColumna + 1) % this.columnasTotales;
      this.frameCount = 0;
    }

    const frameAncho = this.img.width / this.columnasTotales;
    ctx.drawImage(
      this.img,
      this.spriteColumna * frameAncho,
      0,
      frameAncho,
      this.img.height,
      this.x,
      this.y,
      this.ancho,
      this.alto
    );
  };
}

function actualizarPiso() {
  piso = Math.floor(puntos / 8);
}

// ========= INICIO =========
const fuente = new FontFace("ByteBounce", "url('font/ByteBounce.ttf') format('truetype')");

window.onload = function () {
  canvas = document.getElementById("canvas");
  ctx = canvas.getContext("2d");

  canvas.setAttribute("tabindex", "0");
  canvas.focus();

  fuente.load();
  document.fonts.add(fuente);

  imgFondo.src = "img/fondoescaleras.png";
  imgCafe.src = "img/cafe.png";
  imgCarpeta.src = "img/carpeta.png";
  imgEscuadra.src = "img/escuadra.png";
  imgCutter.src = "img/cutter.png";
  imgPintura.src = "img/pintura.png";
  imgArquitectura.src = "img/arquitecturasprite.png";
  imgGrafico.src = "img/graficosprite.png";
  imgIndumentaria.src = "img/indumentariasprite.png";
  imgPaisajismo.src = "img/paisajismosprite.png";
  imgPersonaje.src = "img/dissprite.png";
  imgGano.src = "img/gano.png";
  imgPerdio.src = "img/perdio.png";

  imgPersonaje.onload = function () {
    iniciarJuego();
  };

  const btnPausa = document.getElementById("btnPausa");
  if (btnPausa) {
    btnPausa.addEventListener("click", () => {
      pausado = !pausado;
      btnPausa.textContent = pausado ? "▶️ Reanudar" : "⏸️ Pausar";
    });
  }
};

function moverFondo() {
  posFondo += velocidadFondo;
  ctx.drawImage(imgFondo, 0, posFondo, canvas.width, canvas.height);
  ctx.drawImage(imgFondo, 0, posFondo - canvas.height, canvas.width, canvas.height);
  if (posFondo >= canvas.height) posFondo = 0;
}

function reiniciarJuego() {
  puntos = 0;
  vidas = 5;
  piso = 0;
  juegoActivo = true;
  pausado = false;
  iniciarJuego();
}

function iniciarJuego() {
  if (intervaloJuego) clearInterval(intervaloJuego);
  let velocidadJuego = 1000 / 30;

  intervaloJuego = setInterval(() => {
    if (!juegoActivo) return;

    if (pausado) {
      ctx.font = "70px ByteBounce";
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.fillText("PAUSA", canvas.width / 2, canvas.height / 2);
      return;
    }

    if (vidas > 0) {
      velocidadFondo = piso >= 3 ? 4.5 : 3;
      personaje.mover();
      sonidoFondo.play();
      musicaFondo.play();

      [cafe, carpeta, escuadra, cutter, pintura].forEach((o) => {
        o.caer();
        o.colisionar();
      });

      let enemigosActivos = [];
      if (piso === 0) enemigosActivos = [enemigoUno];
      else if (piso === 1) enemigosActivos = [enemigoUno, enemigoDos];
      else if (piso === 2) enemigosActivos = [enemigoUno, enemigoDos, enemigoTres];
      else enemigosActivos = [enemigoUno, enemigoDos, enemigoTres, enemigoCuatro];

      enemigosActivos.forEach((e) => {
        e.caer();
        e.colisionar();
        e.evadir();
      });

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      moverFondo();
      personaje.dibujar();
      [cafe, carpeta, escuadra, cutter, pintura].forEach((o) => o.dibujar());
      enemigosActivos.forEach((e) => e.dibujar());
      dibujarTexto();

      if (piso >= 5) {
        juegoActivo = false;
        mostrarGano();
      }
    } else {
      mostrarPerdio();
    }
  }, velocidadJuego);
}

function dibujarTexto() {
  ctx.font = "35px ByteBounce";
  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 4;
  ctx.strokeText("Puntos: " + puntos, 20, 40);
  ctx.fillText("Puntos: " + puntos, 20, 40);
  const textoPiso = "Piso: " + piso;
  const anchoPiso = ctx.measureText(textoPiso).width;
  ctx.strokeText(textoPiso, (canvas.width - anchoPiso) / 2, 40);
  ctx.fillText(textoPiso, (canvas.width - anchoPiso) / 2, 40);
  ctx.strokeText("Vidas: " + vidas, 480, 40);
  ctx.fillText("Vidas: " + vidas, 480, 40);
}

function mostrarGano() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imgGano, 0, 0, canvas.width, canvas.height);
  ctx.font = "50px ByteBounce";
  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 5;
  ctx.textAlign = "center";
  ctx.strokeText("¡Llegaste a tiempo! :D", canvas.width / 2, 700);
  ctx.fillText("¡Llegaste a tiempo! :D", canvas.width / 2, 700);
}

function mostrarPerdio() {
  juegoActivo = false;
  clearInterval(intervaloJuego);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imgPerdio, 0, 0, canvas.width, canvas.height);

  // --- Texto principal ---
  ctx.font = "50px ByteBounce";
  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 5;
  ctx.textAlign = "center";
  const x = canvas.width / 2;
  const y = 650;
  ctx.strokeText("La clase ya empezó :(", x, y);
  ctx.fillText("La clase ya empezó :(", x, y);

  // --- Botón "REINICIAR" ---
  const btnAncho = 250;
  const btnAlto = 80;
  const btnX = x - btnAncho / 2;
  const btnY = y + 30;

  // Texto del botón (misma tipografía)
  ctx.font = "50px ByteBounce";
  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 5;
  ctx.strokeText("REINICIAR", x, btnY + 30);
  ctx.fillText("REINICIAR", x, btnY + 30);

  // --- Detección de click ---
  canvas.onclick = function (e) {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Detectar si clickeó dentro del botón
    if (
      clickX > btnX &&
      clickX < btnX + btnAncho &&
      clickY > btnY &&
      clickY < btnY + btnAlto
    ) {
      canvas.onclick = null;
      // recargar el juego completo (reinicia todo el estado)
      window.location.reload(); 
      // si preferís solo reiniciar sin recargar: reiniciarJuego();
    }
  };
}

document.addEventListener("keydown", (e) => {
  if (e.key === "a" || e.key === "ArrowLeft") teclaIzquierda = true;
  if (e.key === "d" || e.key === "ArrowRight") teclaDerecha = true;
  if (e.key === "p" || e.key === "P") pausado = !pausado;
});
document.addEventListener("keyup", (e) => {
  if (e.key === "a" || e.key === "ArrowLeft") teclaIzquierda = false;
  if (e.key === "d" || e.key === "ArrowRight") teclaDerecha = false;
});

