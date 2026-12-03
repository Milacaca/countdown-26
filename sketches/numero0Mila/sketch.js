import { createEngine } from "countdown-engine"
import { Spring } from "countdown-utils"

const { renderer, input, math, run, finish, } = createEngine()
const { ctx, canvas } = renderer

const perso1 = new Image()
perso1.src = new URL("./svg/finalgobelin1.svg", import.meta.url).href

const perso2 = new Image()
perso2.src = new URL("./svg/finalgobelin2.svg", import.meta.url).href

const perso3 = new Image()
perso3.src = new URL("./svg/finalgobelin3.svg", import.meta.url).href

const overlay = new Image()
overlay.src = new URL("./svg/cage.svg", import.meta.url).href

const arrivals = [
  { image: perso3, direction: "bottom" },
  { image: perso2, direction: "right" },
  { image: perso1, direction: "top" },
]
const arrivalDuration = 1
let arrivalIndex = 0
let arrivalTime = 0
const cagePeekHeight = 80
const cageStartY = -canvas.height
const cagePeekY = cageStartY + cagePeekHeight
const cageRestY = 0
const cageRevealDuration = 1
let cageRevealTime = 0
let cageRevealed = false
const cageY = new Spring({
  position: cageStartY,
  frequency: 2,
  halfLife: 0.065,
  target: cagePeekY
})
let cageTargetY = cagePeekY
let downMousePosY = 0
let downCageY = 0
let cageDragging = false

run(update)

function update(dt) {
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  if (!input.hasStarted()) {
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    return
  }

  for (let i = 0; i < arrivalIndex; i++) {
    const image = arrivals[i].image
    if (image.complete && image.naturalWidth > 0) {
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    }
  }

  if (arrivalIndex >= arrivals.length) {
    if (overlay.complete && overlay.naturalWidth > 0) {
      if (!cageRevealed) {
        cageRevealTime = Math.min(cageRevealTime + dt, cageRevealDuration)
        const progress = cageRevealTime / cageRevealDuration
        const easedProgress = 1 - Math.pow(1 - progress, 3)
        cageY.position = cageStartY + (cagePeekY - cageStartY) * easedProgress

        if (cageRevealTime >= cageRevealDuration) {
          cageY.position = cagePeekY
          cageY.velocity = 0
          cageRevealed = true
        }
      } else {
        if (input.isDown()) {
          downMousePosY = input.getY()
          downCageY = cageY.position
          cageDragging = true
        }

        if (cageDragging && input.isPressed()) {
          cageTargetY = input.getY() - downMousePosY + downCageY
        }

        if (input.isUp()) {
          cageDragging = false
          cageTargetY = cageRestY
        }

        cageY.target = cageTargetY
        cageY.step(dt)
      }

      ctx.drawImage(overlay, 0, cageY.position, canvas.width, canvas.height)
    }
    return
  }

  const arrival = arrivals[arrivalIndex]
  if (!arrival.image.complete || arrival.image.naturalWidth === 0) return

  arrivalTime = Math.min(arrivalTime + dt, arrivalDuration)
  const progress = arrivalTime / arrivalDuration
  const easedProgress = 1 - Math.pow(1 - progress, 3)
  const offset = (1 - easedProgress) * (
    arrival.direction === "right" ? canvas.width : canvas.height
  )
  const x = arrival.direction === "right" ? offset : 0
  const y = arrival.direction === "bottom" ? offset : arrival.direction === "top" ? -offset : 0

  ctx.drawImage(arrival.image, x, y, canvas.width, canvas.height)

  if (arrivalTime >= arrivalDuration) {
    arrivalIndex++
    arrivalTime = 0
  }
}
