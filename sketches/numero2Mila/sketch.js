import { createEngine } from "countdown-engine"
import { Spring } from "countdown-utils"

const { renderer, input, math, run, finish } = createEngine()
const { ctx, canvas } = renderer
// run(update)
const background = new Image()
background.src = new URL("./svg/ecrancinema.svg", import.meta.url).href
const overlay = new Image()
overlay.src = new URL("./svg/siegecinema.svg", import.meta.url).href

const personnage = new Image()
personnage.src = new URL("./svg/gobelincinema.svg", import.meta.url).href
run(update)

const divertissement = new Image()
divertissement.src = new URL("./svg/cinemagoofy.svg", import.meta.url).href
const divertissement2 = new Image()
divertissement2.src = new URL("./svg/macronexplosion.svg", import.meta.url).href
const cinemaGoofySound = new Audio(new URL("./audio/sonscinemagoofy.mp4", import.meta.url).href)
cinemaGoofySound.preload = "auto"
const interactionSound = new Audio(new URL("./audio/interactionsound.mp4", import.meta.url).href)
interactionSound.preload = "auto"
const interactionAudioContext = new AudioContext()
const interactionGain = interactionAudioContext.createGain()
interactionGain.gain.value = 1.2
interactionAudioContext
  .createMediaElementSource(interactionSound)
  .connect(interactionGain)
  .connect(interactionAudioContext.destination)
window.addEventListener("click", () => {
  if (interactionAudioContext.state === "suspended") {
    interactionAudioContext.resume().catch((error) => {
      console.error("Failed to resume interaction audio", error)
    })
  }
})
let introStarted = false
window.addEventListener("click", () => {
  if (introStarted) return
  introStarted = true
  cinemaGoofySound.play().catch((error) => {
    console.error("Failed to play cinema goofy sound", error)
  })
})

const initialCharacterY = canvas.height - 8000;
const targetY = initialCharacterY + 7700;
const targetTolerance = 800;
const whiteFadeDelay = 2;
const whiteFadeDuration = 1.5;
let currentTarget = initialCharacterY;
let downMousePosY = 0;
let downPosY = 0;
const initialZoomScale = 10;
const zoomOutDuration = 2;
const divertissementFadeDuration = 0.45;
const characterEntryDelay = 1.55;
const characterEntryDuration = 3;
const characterEntryStart = zoomOutDuration + characterEntryDelay;
const divertissementFadeOutStart = characterEntryStart + characterEntryDuration;
const divertissementFadeOutDuration = 0.45;
const explosionStart = divertissementFadeOutStart + divertissementFadeOutDuration;
const introDuration = explosionStart;
let introTime = 0;
let explosionShakeTime = 0;
let fadeToWhite = false;
let whiteFadeTime = 0;

let posY = new Spring({
  position: currentTarget,
  frequency: 2.5,
  damping: 0.5,
  target: currentTarget
})


function update(dt) {
  if (introStarted) {
    introTime = Math.min(introTime + dt, introDuration);
  }
  if (introTime >= explosionStart) {
    explosionShakeTime += dt;
  }
  const zoomProgress = Math.min(introTime / zoomOutDuration, 1);
  const backgroundScale = 1 + (initialZoomScale - 1) * Math.pow(1 - zoomProgress, 3);
  const divertissementFadeInProgress = Math.max(0, Math.min(
    (introTime - zoomOutDuration) / divertissementFadeDuration,
    1
  ));
  const divertissementFadeOutProgress = Math.max(0, Math.min(
    (introTime - divertissementFadeOutStart) / divertissementFadeOutDuration,
    1
  ));
  const divertissementOpacity = Math.min(
    divertissementFadeInProgress,
    1 - divertissementFadeOutProgress
  );

  if (introTime >= introDuration) {
    if (!fadeToWhite) {
      if (input.isDown()) {
        downMousePosY = input.getY()
        downPosY = posY.position
        interactionSound.pause()
        interactionSound.currentTime = 0
        interactionSound.playbackRate = 0.95 + Math.random() * 0.1
        interactionSound.play().catch((error) => {
          console.error("Failed to play interaction sound", error)
        })
      }

      if (input.isPressed()) {
        currentTarget = input.getY() - downMousePosY + downPosY
      }

      if (input.isUp() && Math.abs(currentTarget - targetY) < targetTolerance) {
        fadeToWhite = true
      }
    }

    posY.target = currentTarget
    posY.step(dt)

    if (fadeToWhite) {
      whiteFadeTime = Math.min(whiteFadeTime + dt, whiteFadeDelay + whiteFadeDuration)
    }
  }

  if (background.complete && background.naturalWidth > 0) {
    drawZoomed(background, backgroundScale)
  }

  if (divertissement.complete && divertissement.naturalWidth > 0 && divertissementOpacity > 0) {
    ctx.save()
    ctx.globalAlpha = divertissementOpacity
    ctx.drawImage(divertissement, 0, 0, canvas.width, canvas.height)
    ctx.restore()
  }

  if (introTime >= explosionStart && divertissement2.complete && divertissement2.naturalWidth > 0) {
    const shakeX = Math.sin(explosionShakeTime * 31) * 2;
    const shakeY = Math.cos(explosionShakeTime * 37) * 1.5;
    ctx.drawImage(divertissement2, shakeX, shakeY, canvas.width, canvas.height)
  }

  if (personnage.complete && personnage.naturalWidth > 0) {
    const entryProgress = Math.max(0, Math.min(
      (introTime - characterEntryStart) / characterEntryDuration,
      1
    ));
    const characterY = introTime < introDuration
      ? canvas.height + (currentTarget - canvas.height) * (1 - Math.pow(1 - entryProgress, 3))
      : posY.position;
    ctx.drawImage(personnage, 0, characterY, canvas.width, personnage.naturalHeight * (canvas.width / personnage.naturalWidth))
  }

  if (overlay.complete && overlay.naturalWidth > 0) {
    drawZoomed(overlay, backgroundScale)
  }

  if (fadeToWhite) {
    const fadeProgress = Math.max(0, Math.min(
      (whiteFadeTime - whiteFadeDelay) / whiteFadeDuration,
      1
    ))
    cinemaGoofySound.volume = 1 - fadeProgress
    ctx.save()
    ctx.globalAlpha = fadeProgress
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
    if (fadeProgress >= 1) finish()
  }

}

function drawZoomed(image, scale) {
  const width = canvas.width * scale;
  const height = canvas.height * scale;
  ctx.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);

}