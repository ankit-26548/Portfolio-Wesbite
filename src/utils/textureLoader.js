import * as THREE from 'three'

function parseTechColor(value) {
    try {
        return new THREE.Color(value || '#49c8f2')
    } catch {
        return new THREE.Color('#49c8f2')
    }
}

function makeTransparentLogo(image) {
    const canvas = document.createElement('canvas')
    canvas.width = 184
    canvas.height = 200
    const context = canvas.getContext('2d', { willReadFrequently: true })
    const scale = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight)
    const width = image.naturalWidth * scale
    const height = image.naturalHeight * scale
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height)

    const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
    for (let index = 0; index < pixels.data.length; index += 4) {
        const red = pixels.data[index]
        const green = pixels.data[index + 1]
        const blue = pixels.data[index + 2]
        const lightest = Math.min(red, green, blue)
        const colorSpread = Math.max(red, green, blue) - lightest
        if (lightest > 218 && colorSpread < 34) {
            pixels.data[index + 3] = 0
        } else if (lightest > 190 && colorSpread < 28) {
            pixels.data[index + 3] *= (218 - lightest) / 28
        }
    }
    context.putImageData(pixels, 0, 0)
    return canvas
}

function makeTexture(image, name, color) {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const context = canvas.getContext('2d')
    const tint = parseTechColor(color)
    const glowColor = `rgba(${Math.round(tint.r * 255)}, ${Math.round(tint.g * 255)}, ${Math.round(tint.b * 255)}, `
    const glow = context.createRadialGradient(128, 128, 10, 128, 128, 126)
    glow.addColorStop(0, `${glowColor}0.4)`)
    glow.addColorStop(0.52, `${glowColor}0.13)`)
    glow.addColorStop(1, `${glowColor}0)`)
    context.fillStyle = glow
    context.fillRect(0, 0, canvas.width, canvas.height)

    if (image) {
        const logoCanvas = makeTransparentLogo(image)
        context.shadowColor = `#${tint.getHexString()}`
        context.shadowBlur = 12
        context.drawImage(logoCanvas, 36, 28)
    } else {
        context.shadowColor = `#${tint.getHexString()}`
        context.shadowBlur = 22
        context.fillStyle = '#e9f8ff'
        context.font = '600 76px sans-serif'
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        context.fillText(name.split(/\s|\//).map((part) => part[0]).join('').slice(0, 3).toUpperCase(), 128, 128)
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.needsUpdate = true
    return texture
}

export function loadTechTexture(source, name, color) {
    return new Promise((resolve) => {
        const image = new Image()
        image.onload = () => resolve(makeTexture(image, name, color))
        image.onerror = () => resolve(makeTexture(null, name, color))
        image.src = source
    })
}