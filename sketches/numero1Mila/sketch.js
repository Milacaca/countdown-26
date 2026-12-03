import { createEngine } from "countdown-engine"
import { Spring } from "countdown-utils"

const { renderer, input, math, run, finish, } = createEngine()
const { ctx, canvas } = renderer

const background = new Image()
background.src = new URL("./svg/gobelingrossebouche.svg", import.meta.url).href
const secondBackground = new Image()
secondBackground.src = new URL("./svg/wiggles.svg", import.meta.url).href
const thirdBackground = new Image()
thirdBackground.src = new URL("./svg/wiggle.svg", import.meta.url).href
const overlay = new Image()
overlay.src = new URL("./svg/blabla.svg", import.meta.url).href
const secondOverlay = new Image()
secondOverlay.src = new URL("./svg/bulle1.svg", import.meta.url).href
const thirdOverlay = new Image()
thirdOverlay.src = new URL("./svg/blabla2.svg", import.meta.url).href
const fourthOverlay = new Image()
fourthOverlay.src = new URL("./svg/blabla3.svg", import.meta.url).href
const finalBackground = new Image()
finalBackground.src = new URL("./svg/gobelinchut.svg", import.meta.url).href

const backgrounds = [secondBackground, thirdBackground]
let backgroundShakeTime = 0
let backgroundCycleTime = 0

run(update)

let showOverlay = true
let showThirdOverlay = true
let showFourthOverlay = true

const spring = new Spring({
	position: -canvas.width,
	frequency: 0.50,
	halfLife: 0.3
})

const overlayAnimationDuration = 2
let overlayAnimationTime = 0

const secondOverlayAnimationDuration = 2
let secondOverlayAnimationTime = 0

const thirdOverlayAnimationDuration = 1.5
let thirdOverlayAnimationTime = 0
let thirdOverlayDelayTime = 0

const fourthOverlayAnimationDuration = 1.2
let fourthOverlayAnimationTime = 0
let fourthOverlayDelayTime = 0

function update(dt) {

	ctx.clearRect(0, 0, canvas.width, canvas.height)

	backgroundShakeTime += dt
	backgroundCycleTime += dt

	const shakeAmount = 2
	const shakeX = Math.sin(backgroundShakeTime * 28) * shakeAmount
	const shakeY = Math.sin(backgroundShakeTime * 23) * shakeAmount
	const finalSceneActive = !showOverlay && !showThirdOverlay && !showFourthOverlay

	if (finalSceneActive) {
		if (finalBackground.complete && finalBackground.naturalWidth > 0) {
			ctx.drawImage(finalBackground, 0, 0, canvas.width, canvas.height)
		}
	} else if (background.complete && background.naturalWidth > 0) {
		ctx.drawImage(
			background,
			shakeX - shakeAmount,
			shakeY - shakeAmount,
			canvas.width + shakeAmount * 2,
			canvas.height + shakeAmount * 2
		)
	}

	if (!finalSceneActive) {
		const activeBackground = backgrounds[Math.floor(backgroundCycleTime) % backgrounds.length]
		if (activeBackground.complete && activeBackground.naturalWidth > 0) {
			ctx.drawImage(
				activeBackground,
				shakeX - shakeAmount,
				shakeY - shakeAmount,
				canvas.width + shakeAmount * 2,
				canvas.height + shakeAmount * 2
			)
		}
	}

	if (input.hasStarted()) {
		overlayAnimationTime = Math.min(overlayAnimationTime + dt, overlayAnimationDuration)
		const progress = overlayAnimationTime / overlayAnimationDuration
		const c1 = 1.2
		const c3 = c1 + 1
		const easedProgress =
			1 + c3 * Math.pow(progress - 1, 3) + c1 * Math.pow(progress - 1, 2)
		const scale = 0.05 + easedProgress * 0.95
		const width = canvas.width * scale
		const height = canvas.height * scale
		const x = (canvas.width - width) / 2
		const y = (canvas.height - height) / 2

		const insideClickArea =
			input.getX() >= 200 &&
			input.getX() <= 600 &&
			input.getY() >= 300 &&
			input.getY() <= 700

		if (
			showOverlay &&
			overlayAnimationTime >= overlayAnimationDuration &&
			input.isDown() &&
			insideClickArea
		) {
			showOverlay = false
		}

		if (showOverlay) {
			ctx.drawImage(overlay, x, y, width, height)
		}

	}

	if (input.hasStarted() && overlayAnimationTime >= overlayAnimationDuration) {
		thirdOverlayAnimationTime = Math.min(thirdOverlayAnimationTime + dt, thirdOverlayAnimationDuration)
		const progress = thirdOverlayAnimationTime / thirdOverlayAnimationDuration
		const c1 = 1.1
		const c3 = c1 + 1
		const easedProgress =
			1 + c3 * Math.pow(progress - 1, 3) + c1 * Math.pow(progress - 1, 2)
		const scale = 0.05 + easedProgress * 0.95
		const width = canvas.width * scale
		const height = canvas.height * scale
		const x = (canvas.width - width) / 2
		const y = (canvas.height - height) / 2

		const insideClickArea =
			input.getX() >= 2300 &&
			input.getX() <= 2700 &&
			input.getY() >= 700 &&
			input.getY() <= 1100

		if (
			showThirdOverlay &&
			thirdOverlayAnimationTime >= thirdOverlayAnimationDuration &&
			input.isDown() &&
			insideClickArea
		) {
			showThirdOverlay = false
		}
		if (showThirdOverlay) {
			ctx.drawImage(thirdOverlay, x, y, width, height)
		}
	}

	if (input.hasStarted() && thirdOverlayAnimationTime >= thirdOverlayAnimationDuration) {
		fourthOverlayAnimationTime = Math.min(fourthOverlayAnimationTime + dt, fourthOverlayAnimationDuration)
		const progress = fourthOverlayAnimationTime / fourthOverlayAnimationDuration
		const c1 = 1.3
		const c3 = c1 + 1
		const easedProgress =
			1 + c3 * Math.pow(progress - 1, 3) + c1 * Math.pow(progress - 1, 2)
		const scale = 0.05 + easedProgress * 0.95
		const width = canvas.width * scale
		const height = canvas.height * scale
		const x = (canvas.width - width) / 2
		const y = (canvas.height - height) / 2

		const insideClickArea =
			input.getX() >= 200 &&
			input.getX() <= 800 &&
			input.getY() >= 900 &&
			input.getY() <= 1300

		if (
			showFourthOverlay &&
			fourthOverlayAnimationTime >= fourthOverlayAnimationDuration &&
			input.isDown() &&
			insideClickArea
		) {
			showFourthOverlay = false
		}

		if (showFourthOverlay) {
			ctx.drawImage(fourthOverlay, x, y, width, height)
		}
	}

	if (finalSceneActive) {
		secondOverlayAnimationTime = Math.min(
			secondOverlayAnimationTime + dt,
			secondOverlayAnimationDuration
		)
		const progress = secondOverlayAnimationTime / secondOverlayAnimationDuration
		const c1 = 1.2
		const c3 = c1 + 1
		const easedProgress =
			1 + c3 * Math.pow(progress - 1, 3) + c1 * Math.pow(progress - 1, 2)
		const scale = 0.05 + easedProgress * 0.95
		const width = canvas.width * scale
		const height = canvas.height * scale
		const x = (canvas.width - width) / 2
		const y = (canvas.height - height) / 2

		if (secondOverlay.complete && secondOverlay.naturalWidth > 0) {
			ctx.drawImage(secondOverlay, x, y, width, height)
		}
	}


	//ctx.strokeStyle = "red"
	//ctx.lineWidth = 30
	//ctx.strokeRect(200, 650, 900, 700)


}