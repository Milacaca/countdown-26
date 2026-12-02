import { createEngine } from "countdown-engine"
import { Spring } from "countdown-utils"

const { renderer, input, math, run, finish, } = createEngine()
const { ctx, canvas } = renderer

const background = new Image()
background.src = new URL("./svg/gobelingrossebouche.svg", import.meta.url).href
const overlay = new Image()
overlay.src = new URL("./svg/blabla.svg", import.meta.url).href
const secondOverlay = new Image()
secondOverlay.src = new URL("./svg/bulle1.svg", import.meta.url).href
const secondbackground = new Image()
secondbackground.src = new URL("./svg/gobelinchut.svg", import.meta.url).href

run(update)

const spring = new Spring({
	position: -canvas.width,
	frequency: 0.50,
	halfLife: 0.3
})


function update(dt) {


}