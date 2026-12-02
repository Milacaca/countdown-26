import { createEngine } from "countdown-engine"
import { Spring } from "countdown-utils"

const { renderer, input, math, run, finish } = createEngine()
const { ctx, canvas } = renderer
// run(update)
const background = new Image()
background.src = new URL("./svg/ecrancinema3.svg", import.meta.url).href
const overlay = new Image()
overlay.src = new URL("./svg/siegecinema.svg", import.meta.url).href

const personnage = new Image()
personnage.src = new URL("./svg/gobelincinema.svg", import.meta.url).href
run(update)

let currentTarget = canvas.height - 8000;
let downMousePosY = 0;
let downPosY = 0;

let posY = new Spring({
  position: currentTarget,
  frequency: 2.5,
  damping: 0.5,
  target: currentTarget
})


function update(dt) {

  if (input.isDown()) {
    downMousePosY = input.getY()
    downPosY = posY.position
  }

  if (input.isPressed()) {
    currentTarget = input.getY() - downMousePosY + downPosY
  }

  posY.target = currentTarget
  posY.step(dt)

  if (background.complete && background.naturalWidth > 0) {
    ctx.drawImage(background, 0, 0, canvas.width, canvas.height)
  }

  if (personnage.complete && personnage.naturalWidth > 0) {
    ctx.drawImage(personnage, 0, posY.position, canvas.width, personnage.naturalHeight * (canvas.width / personnage.naturalWidth))
  }

  if (overlay.complete && overlay.naturalWidth > 0) {
    ctx.drawImage(overlay, 0, 0, canvas.width, canvas.height)
  }

}