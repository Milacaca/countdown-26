import { createEngine } from "countdown-engine"
import { Spring } from "countdown-utils"

const { renderer, input, math, run, finish, } = createEngine()
const { ctx, canvas } = renderer
const background = new Image()
background.src = new URL("./svg/gobelinbackground.svg", import.meta.url).href
const overlay = new Image()
overlay.src = new URL("./svg/gobelinmanspred.svg", import.meta.url).href
run(update)
const secondOverlay = new Image()
secondOverlay.src = new URL("./svg/gobelinnumero3.svg", import.meta.url).href

const metroOverlay = new Image()
metroOverlay.src = new URL("./svg/metro.svg", import.meta.url).href
metroOverlay.onerror = () => {
  console.error("Failed to load metro.svg")
}
const portedroite = new Image()
portedroite.src = new URL("./svg/portedroite.svg", import.meta.url).href
const portegauche = new Image()
portegauche.src = new URL("./svg/portegauche.svg", import.meta.url).href
const metroOverlay4 = new Image()

const METRO_STOP_POSITION = 2.78
const ENDING_WAIT_DURATION = 3
let endingWaitTime = 0
let entranceComplete = false
let metroExitStarted = false
let metroExitComplete = false
let metroEntranceSpring
const doorSpring = new Spring({
  frequency: 0.5,
  halfLife: 0.3
})
const metroExitSpring = new Spring({
  frequency: 0.25,
  halfLife: 0.35
})

let showSecondOverlay = false
const targetX = canvas.width * 0.7
const targetTolerance = 800


let currentTarget = canvas.width / 4.5;
let downMousePosX = 0;
let downPosX = 0;

let posX = new Spring({
  position: currentTarget,
  frequency: 2.5,
  halfLife: 0.1,
  target: currentTarget
})


function update(dt) {
  if (!entranceComplete) {
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    if (!input.hasStarted()) return

    if (metroOverlay.complete && metroOverlay.naturalWidth > 0) {
      const metroHeight = canvas.height
      const metroWidth = metroOverlay.naturalWidth * (metroHeight / metroOverlay.naturalHeight)
      const startX = -metroWidth - canvas.width
      const stopX = canvas.width * METRO_STOP_POSITION - metroWidth
      if (!metroEntranceSpring) {
        metroEntranceSpring = new Spring({
          position: startX,
          target: stopX,
          frequency: 0.5,
          halfLife: 0.3
        })
      }
      metroEntranceSpring.target = stopX
      metroEntranceSpring.step(dt)
      const settleTolerance = canvas.width * 0.005
      if (
        Math.abs(stopX - metroEntranceSpring.position) < settleTolerance &&
        Math.abs(metroEntranceSpring.velocity) < settleTolerance
      ) {
        metroEntranceSpring.position = stopX
        metroEntranceSpring.velocity = 0
        entranceComplete = true
      }
      const metroX = metroEntranceSpring.position

      const doorsX = metroX - stopX
      if (portegauche.complete && portegauche.naturalWidth > 0) {
        ctx.drawImage(portegauche, doorsX, 0, canvas.width, canvas.height)
      }
      if (portedroite.complete && portedroite.naturalWidth > 0) {
        ctx.drawImage(portedroite, doorsX, 0, canvas.width, canvas.height)
      }
      ctx.drawImage(metroOverlay, metroX, 0, metroWidth, metroHeight)
    }

    if (!entranceComplete) return
  }

  if (showSecondOverlay && !metroExitComplete) {
    endingWaitTime = Math.min(endingWaitTime + dt, ENDING_WAIT_DURATION)
  }

  if (entranceComplete) {
    doorSpring.target = showSecondOverlay && endingWaitTime >= ENDING_WAIT_DURATION
      ? 0
      : canvas.width * 0.5
    doorSpring.step(dt)
  }

  const settleTolerance = canvas.width * 0.005
  const doorsAreClosed =
    Math.abs(doorSpring.position) < settleTolerance &&
    Math.abs(doorSpring.velocity) < settleTolerance

  if (
    showSecondOverlay &&
    endingWaitTime >= ENDING_WAIT_DURATION &&
    doorsAreClosed &&
    !metroExitStarted
  ) {
    metroExitStarted = true
    const metroHeight = canvas.height
    const metroWidth = metroOverlay.naturalWidth * (metroHeight / metroOverlay.naturalHeight)
    metroExitSpring.position = canvas.width * METRO_STOP_POSITION - metroWidth
    metroExitSpring.velocity = 0
    metroExitSpring.target = canvas.width + metroWidth
  }

  if (metroExitStarted && !metroExitComplete) {
    metroExitSpring.step(dt)
    if (
      Math.abs(metroExitSpring.target - metroExitSpring.position) < settleTolerance &&
      Math.abs(metroExitSpring.velocity) < settleTolerance
    ) {
      metroExitSpring.position = metroExitSpring.target
      metroExitSpring.velocity = 0
      metroExitComplete = true
      finish()
    }
  }

  if (metroExitStarted || metroExitComplete) {
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    if (!metroExitComplete && metroOverlay.complete && metroOverlay.naturalWidth > 0) {
      const metroHeight = canvas.height
      const metroWidth = metroOverlay.naturalWidth * (metroHeight / metroOverlay.naturalHeight)
      const stopX = canvas.width * METRO_STOP_POSITION - metroWidth
      const doorsX = metroExitSpring.position - stopX
      if (portegauche.complete && portegauche.naturalWidth > 0) {
        ctx.drawImage(portegauche, doorsX, 0, canvas.width, canvas.height)
      }
      if (portedroite.complete && portedroite.naturalWidth > 0) {
        ctx.drawImage(portedroite, doorsX, 0, canvas.width, canvas.height)
      }
      ctx.drawImage(metroOverlay, metroExitSpring.position, 0, metroWidth, metroHeight)
    }

    return
  }

  if (!showSecondOverlay) {
    if (input.isDown()) {
      downMousePosX = input.getX()
      downPosX = posX.position
    }

    if (input.isPressed()) {
      currentTarget = input.getX() - downMousePosX + downPosX
    }

    currentTarget = math.clamp(currentTarget, 0, canvas.width)
    posX.target = currentTarget
    posX.step(dt)
  }

  const leftX = canvas.width * 0.46
  const rightX = canvas.width * 0.54
  const topY = canvas.height / 2.6
  const bottomY = topY + 470


  if (background.complete && background.naturalWidth > 0) {
    ctx.drawImage(background, 0, 0, canvas.width, canvas.height)
  }

  ctx.beginPath();
  ctx.moveTo(rightX, topY)
  ctx.lineTo(canvas.width - posX.position, topY)
  ctx.lineTo(rightX, bottomY)
  ctx.strokeStyle = "black"
  ctx.lineWidth = 35
  ctx.stroke()

  ctx.beginPath();
  ctx.moveTo(rightX, topY)
  ctx.lineTo(canvas.width - posX.position, topY)
  ctx.lineTo(rightX, bottomY)
  ctx.strokeStyle = "white"
  ctx.lineWidth = 20
  ctx.stroke()

  ctx.beginPath();
  ctx.moveTo(leftX, topY)
  ctx.lineTo(posX.position, topY)
  ctx.lineTo(leftX, bottomY)
  ctx.strokeStyle = "black"
  ctx.lineWidth = 35
  ctx.stroke()

  ctx.beginPath();
  ctx.moveTo(leftX, topY)
  ctx.lineTo(posX.position, topY)
  ctx.lineTo(leftX, bottomY)
  ctx.strokeStyle = "white"
  ctx.lineWidth = 20
  ctx.stroke()
  ctx.closePath()

  // if (input.isUp() && Math.abs(currentTarget - targetX) < targetTolerance) {
  //   showSecondOverlay = true
  //   console.log("showSecondOverlay", showSecondOverlay)
  // }

  if (!showSecondOverlay && input.isUp() && Math.abs(currentTarget - targetX) < targetTolerance) {
    showSecondOverlay = true
    console.log("showSecondOverlay", showSecondOverlay)
  }

  // console.log("targetX", Math.abs(currentTarget - targetX))
  // console.log("currentTarget", currentTarget)
  // console.log("showSecondOverlay", showSecondOverlay)
  const activeOverlay = showSecondOverlay ? secondOverlay : overlay

  if (activeOverlay.complete && activeOverlay.naturalWidth > 0) {
    ctx.drawImage(activeOverlay, 0, 0, canvas.width, canvas.height)
  }

  const doorOffset = doorSpring.position

  if (portegauche.complete && portegauche.naturalWidth > 0) {
    ctx.drawImage(portegauche, -doorOffset, 0, canvas.width, canvas.height)
  }
  if (portedroite.complete && portedroite.naturalWidth > 0) {
    ctx.drawImage(portedroite, doorOffset, 0, canvas.width, canvas.height)
  }

  if (metroOverlay.complete && metroOverlay.naturalWidth > 0) {
    const metroHeight = canvas.height
    const metroWidth = metroOverlay.naturalWidth * (metroHeight / metroOverlay.naturalHeight)
    const stopX = canvas.width * METRO_STOP_POSITION - metroWidth
    ctx.drawImage(metroOverlay, stopX, 0, metroWidth, metroHeight)
  }

}

