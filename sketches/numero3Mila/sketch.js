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

let showSecondOverlay = false
const targetX = canvas.width * 0.7
const targetTolerance = 800


let currentTarget = canvas.width / 4.5;
let downMousePosX = 0;
let downPosX = 0;

let posX = new Spring({
  position: currentTarget,
  frequency: 2.5,
  damping: 0.5,
  target: currentTarget
})


function update(dt) {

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

  if (input.isUp() && Math.abs(currentTarget - targetX) < targetTolerance) {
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


}

