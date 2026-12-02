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
const thirdOverlay = new Image()
thirdOverlay.src = new URL("./svg/blabla2.svg", import.meta.url).href
const fourthOverlay = new Image()
fourthOverlay.src = new URL("./svg/blabla3.svg", import.meta.url).href
const secondbackground = new Image()
secondbackground.src = new URL("./svg/gobelinchut.svg", import.meta.url).href

run(update)

const spring = new Spring({
	position: -canvas.width,
	frequency: 0.50,
	halfLife: 0.3
})

const overlayAnimationDuration = 2.5
let overlayAnimationTime = 0

function update(dt) {
	if (background.complete && background.naturalWidth > 0) {
		ctx.drawImage(background, 0, 0, canvas.width, canvas.height)
	}

	if (input.hasStarted()) {
		overlayAnimationTime = Math.min(overlayAnimationTime + dt, overlayAnimationDuration)
		const progress = overlayAnimationTime / overlayAnimationDuration
		const easedProgress = progress * progress * (3 - 2 * progress)
		const scale = 0.05 + easedProgress * 0.95
		const width = canvas.width * scale
		const height = canvas.height * scale
		const x = (canvas.width - width) / 2
		const y = (canvas.height - height) / 2

		ctx.drawImage(overlay, x, y, width, height)
	}

}