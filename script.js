// PERSONALIZACIÓN: reemplazá este valor por el número de WhatsApp que recibirá las confirmaciones.
// Formato internacional, solo números. Ejemplo: 5491123456789
const WHATSAPP_NUMBER = "5491130672882";

const eventDate = new Date("2027-02-13T21:30:00-03:00").getTime();
const $ = (id) => document.getElementById(id);

function updateCountdown() {
  const now = Date.now();
  const distance = eventDate - now;

  if (distance <= 0) {
    $("days").textContent = "000";
    $("hours").textContent = "00";
    $("minutes").textContent = "00";
    $("seconds").textContent = "00";
    $("countdown-message").textContent = "¡Llegó la noche de celebrar! ✦";
    return;
  }

  $("days").textContent = String(Math.floor(distance / 86400000)).padStart(3, "0");
  $("hours").textContent = String(Math.floor((distance % 86400000) / 3600000)).padStart(2, "0");
  $("minutes").textContent = String(Math.floor((distance % 3600000) / 60000)).padStart(2, "0");
  $("seconds").textContent = String(Math.floor((distance % 60000) / 1000)).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Animaciones de entrada al desplazarse.
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

// Música: los navegadores requieren que la persona toque el botón para iniciar el audio.
const music = $("background-music");
const musicButton = $("music-button");
musicButton.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicButton.classList.add("playing");
      musicButton.setAttribute("aria-pressed", "true");
      $("music-label").textContent = "PAUSAR MÚSICA";
    } catch {
      alert("No se pudo reproducir la música. Revisá que hayas agregado el archivo musica.mp3.");
    }
  } else {
    music.pause();
    musicButton.classList.remove("playing");
    musicButton.setAttribute("aria-pressed", "false");
    $("music-label").textContent = "ACTIVAR MÚSICA";
  }
});

// Copiar Alias de regalos
$("copy-alias-btn").addEventListener("click", async () => {
  const alias = $("gift-alias").textContent.trim();
  const feedback = $("copy-feedback");
  try {
    await navigator.clipboard.writeText(alias);
    feedback.textContent = "¡Alias copiado al portapapeles! ✦";
  } catch {
    feedback.textContent = "No se pudo copiar automático. Alias: " + alias;
  }
  setTimeout(() => { feedback.textContent = ""; }, 3000);
});

// Confirmación por WhatsApp.
$("rsvp-button").addEventListener("click", () => {
  if (WHATSAPP_NUMBER.includes("X")) {
    alert("Antes de publicar, abrí script.js y colocá el número de WhatsApp para recibir las confirmaciones.");
    return;
  }
  const message = "¡Hola! Confirmo mi asistencia a los 15 de Moana 💖";
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
});