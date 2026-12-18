import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { techStack as defaultTechStack } from '../../data/techStackData'
import { loadTechTexture } from '../../utils/textureLoader'
import '../../styles/tech-orbit.css'

const ORBIT_COUNT = 150
const DEBRIS_COUNT = 460

function makeGlowTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const context = canvas.getContext('2d')
    const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(95, 231, 255, 0.9)')
    gradient.addColorStop(0.18, 'rgba(23, 189, 255, 0.38)')
    gradient.addColorStop(1, 'rgba(23, 189, 255, 0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(canvas)
}

function makeNebulaTexture() {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 512
    const context = canvas.getContext('2d')
    const clouds = [
        [260, 265, 245, 'rgba(10, 112, 174, 0.25)'],
        [570, 180, 220, 'rgba(15, 70, 145, 0.2)'],
        [810, 360, 190, 'rgba(0, 159, 177, 0.12)'],
    ]
    clouds.forEach(([x, y, radius, color]) => {
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
        gradient.addColorStop(0, color)
        gradient.addColorStop(1, 'rgba(7, 11, 20, 0)')
        context.fillStyle = gradient
        context.fillRect(0, 0, canvas.width, canvas.height)
    })
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
}

function makeTechLabelTexture(name, color) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const context = canvas.getContext('2d')
    context.font = '600 46px sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.shadowColor = color
    context.shadowBlur = 16
    context.fillStyle = '#e8f7ff'
    context.fillText(name, 256, 64, 480)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
}

function TechOrbit({ technologies = defaultTechStack }) {
    const mountRef = useRef(null)
    const focusRef = useRef(null)
    const activeIndexRef = useRef(null)
    const [activeIndex, setActiveIndex] = useState(null)

    useEffect(() => {
        const mount = mountRef.current
        if (!mount) return undefined

        const scene = new THREE.Scene()
        scene.background = new THREE.Color('#070b14')
        scene.fog = new THREE.FogExp2('#070b14', 0.009)

        const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100)
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.12
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D solar system of seven technologies')
        renderer.domElement.setAttribute('role', 'img')
        mount.appendChild(renderer.domElement)

        const ambientLight = new THREE.HemisphereLight('#b9e8ff', '#111a2d', 1.35)
        scene.add(ambientLight)
        const coreLight = new THREE.PointLight('#3ddfff', 12, 24, 1.8)
        scene.add(coreLight)

        const nebulaTexture = makeNebulaTexture()
        const nebula = new THREE.Mesh(
            new THREE.PlaneGeometry(60, 30),
            new THREE.MeshBasicMaterial({ map: nebulaTexture, transparent: true, opacity: 0.82, depthWrite: false, toneMapped: false }),
        )
        nebula.position.set(0, 0, -22)
        scene.add(nebula)

        const stars = new THREE.InstancedMesh(
            new THREE.IcosahedronGeometry(0.035, 0),
            new THREE.MeshBasicMaterial({ color: '#b9e9ff', toneMapped: false }),
            520,
        )
        const starDummy = new THREE.Object3D()
        const starColor = new THREE.Color()
        for (let index = 0; index < stars.count; index += 1) {
            starDummy.position.set((Math.random() - 0.5) * 55, (Math.random() - 0.5) * 29, -17 - Math.random() * 24)
            const scale = 0.35 + Math.random() * 1.35
            starDummy.scale.setScalar(scale)
            starDummy.updateMatrix()
            stars.setMatrixAt(index, starDummy.matrix)
            starColor.setHSL(0.52 + Math.random() * 0.12, 0.5, 0.55 + Math.random() * 0.4)
            stars.setColorAt(index, starColor)
        }
        scene.add(stars)

        const system = new THREE.Group()
        system.rotation.set(0.08, 0.1, -0.035)
        scene.add(system)

        const core = new THREE.Mesh(
            new THREE.SphereGeometry(0.62, 48, 32),
            new THREE.MeshStandardMaterial({ color: '#80f2ff', emissive: '#00bce8', emissiveIntensity: 2.4, roughness: 0.24, metalness: 0.12 }),
        )
        system.add(core)
        const coreGlowTexture = makeGlowTexture()
        const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: coreGlowTexture, color: '#22cfff', transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))
        coreGlow.scale.set(4.5, 4.5, 1)
        system.add(coreGlow)
        coreLight.position.set(0, 0.3, 0)

        const belt = new THREE.Group()
        const debrisGeometry = new THREE.DodecahedronGeometry(0.065, 0)
        const debrisMaterial = new THREE.MeshStandardMaterial({ color: '#8796a8', roughness: 0.92, metalness: 0.08 })
        const debris = new THREE.InstancedMesh(debrisGeometry, debrisMaterial, DEBRIS_COUNT)
        const debrisDummy = new THREE.Object3D()
        const debrisColor = new THREE.Color()
        for (let index = 0; index < DEBRIS_COUNT; index += 1) {
            const angle = Math.random() * Math.PI * 2
            const radius = 4.35 + Math.random() * 0.62
            debrisDummy.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 0.28, Math.sin(angle) * radius * 0.72)
            debrisDummy.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2)
            const scale = 0.35 + Math.random() * 1.45
            debrisDummy.scale.set(scale * (0.65 + Math.random() * 0.6), scale * (0.45 + Math.random() * 0.7), scale)
            debrisDummy.updateMatrix()
            debris.setMatrixAt(index, debrisDummy.matrix)
            debrisColor.setHSL(0.56 + Math.random() * 0.08, 0.1 + Math.random() * 0.14, 0.3 + Math.random() * 0.43)
            debris.setColorAt(index, debrisColor)
        }
        belt.add(debris)
        belt.rotation.set(0.16, 0, -0.04)
        system.add(belt)

        const orbitGroups = []
        const planetRecords = []
        const ownedMaterials = []
        const textures = []
        const orbitMaterial = new THREE.LineBasicMaterial({ color: '#22cfff', transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
        const orbitGlowMaterial = new THREE.LineBasicMaterial({ color: '#1199ff', transparent: true, opacity: 0.105, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
        ownedMaterials.push(orbitMaterial, orbitGlowMaterial)

        technologies.forEach((technology, index) => {
            const radiusX = 2.05 + index * 0.91
            const radiusZ = radiusX * 0.78
            const orbit = new THREE.Group()
            orbit.rotation.set(-0.2, 0, -0.06)
            system.add(orbit)
            orbitGroups.push(orbit)

            const points = []
            for (let point = 0; point <= ORBIT_COUNT; point += 1) {
                const angle = (point / ORBIT_COUNT) * Math.PI * 2
                points.push(new THREE.Vector3(Math.cos(angle) * radiusX, 0, Math.sin(angle) * radiusZ))
            }
            const orbitGeometry = new THREE.BufferGeometry().setFromPoints(points)
            const glowLine = new THREE.LineLoop(orbitGeometry, orbitGlowMaterial)
            const orbitLine = new THREE.LineLoop(orbitGeometry, orbitMaterial)
            orbit.add(glowLine, orbitLine)

            const orbitingBody = new THREE.Group()
            orbitingBody.position.set(radiusX, 0, 0)
            orbit.add(orbitingBody)

            const logoMaterial = new THREE.SpriteMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false })
            const logo = new THREE.Sprite(logoMaterial)
            const logoSize = 0.76 + (index % 3) * 0.06
            logo.scale.set(logoSize, logoSize, 1)
            logo.renderOrder = 3
            orbitingBody.add(logo)
            const labelMaterial = new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })
            const label = new THREE.Sprite(labelMaterial)
            label.scale.set(technology.name.length > 11 ? 1.65 : 1.25, 0.32, 1)
            label.renderOrder = 4
            orbitingBody.add(label)
            ownedMaterials.push(logoMaterial, labelMaterial)

            if (technology.hasRings) {
                const ringGeometry = new THREE.TorusGeometry(logoSize * 0.72, 0.018, 6, 72)
                const ringMaterial = new THREE.MeshBasicMaterial({ color: technology.color, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, toneMapped: false })
                const ring = new THREE.Mesh(ringGeometry, ringMaterial)
                ring.rotation.x = Math.PI * 0.34
                orbitingBody.add(ring)
                ownedMaterials.push(ringMaterial)
            }

            loadTechTexture(technology.textureUrl || technology.logo, technology.name, technology.color).then((texture) => {
                if (disposed) {
                    texture.dispose()
                    return
                }
                textures.push(texture)
                logoMaterial.map = texture
                logoMaterial.needsUpdate = true
            })
            const labelTexture = makeTechLabelTexture(technology.name, technology.color)
            textures.push(labelTexture)
            labelMaterial.map = labelTexture
            planetRecords.push({ ...technology, index, orbitingBody, logo, logoMaterial, label, logoSize, radiusX, angle: index * 0.91, speed: 0.62 / Math.pow(radiusX, 1.28) })
        })

        const raycaster = new THREE.Raycaster()
        const pointer = new THREE.Vector2()
        const cameraTarget = new THREE.Vector3()
        const cameraTargetGoal = new THREE.Vector3()
        const cameraPositionGoal = new THREE.Vector3()
        const defaultCameraPosition = new THREE.Vector3()
        const cameraOffset = new THREE.Vector3()
        const hitPosition = new THREE.Vector3()
        let hoveredPlanet = null
        let pointerDown = null
        let dragging = false
        let targetRotationX = system.rotation.x
        let targetRotationY = system.rotation.y
        let previousTime = 0
        let animationFrame = 0
        let disposed = false
        const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
        let reducedMotion = motionPreference.matches

        const resize = () => {
            const width = Math.max(1, mount.clientWidth)
            const height = Math.max(1, mount.clientHeight)
            camera.aspect = width / height
            const maxRadius = 2.05 + (technologies.length - 1) * 0.91
            const horizontalDistance = maxRadius / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect)
            const distance = Math.max(9, horizontalDistance * 0.82)
            camera.position.set(0, distance * 0.34, distance)
            defaultCameraPosition.copy(camera.position)
            if (activeIndexRef.current === null) cameraPositionGoal.copy(defaultCameraPosition)
            camera.lookAt(cameraTarget)
            camera.updateProjectionMatrix()
            renderer.setSize(width, height, false)
        }

        const updateHover = (event) => {
            const bounds = renderer.domElement.getBoundingClientRect()
            pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
            pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1
            raycaster.setFromCamera(pointer, camera)
            const intersections = raycaster.intersectObjects(planetRecords.map((record) => record.logo), false)
            hoveredPlanet = intersections.length ? planetRecords.find((record) => record.logo === intersections[0].object) : null
            renderer.domElement.style.cursor = dragging ? 'grabbing' : hoveredPlanet ? 'pointer' : 'grab'
        }

        const focusPlanet = (record) => {
            if (!record) return
            activeIndexRef.current = record.index
            record.orbitingBody.getWorldPosition(hitPosition)
            cameraTargetGoal.copy(hitPosition)
            cameraOffset.copy(camera.position).sub(cameraTarget)
            if (cameraOffset.lengthSq() < 1) cameraOffset.set(0, 5, 12)
            cameraOffset.setLength(Math.max(8, camera.position.distanceTo(cameraTarget)))
            cameraPositionGoal.copy(cameraTargetGoal).add(cameraOffset)
            setActiveIndex(record.index)
        }
        focusRef.current = (index) => {
            if (index === null) {
                activeIndexRef.current = null
                cameraTargetGoal.set(0, 0, 0)
                cameraPositionGoal.copy(defaultCameraPosition)
                setActiveIndex(null)
                return
            }
            focusPlanet(planetRecords[index])
        }

        const onPointerDown = (event) => {
            pointerDown = { x: event.clientX, y: event.clientY }
            dragging = false
            renderer.domElement.setPointerCapture(event.pointerId)
            renderer.domElement.style.cursor = 'grabbing'
        }
        const onPointerMove = (event) => {
            if (pointerDown && (event.buttons || event.pointerType === 'touch')) {
                const deltaX = event.clientX - pointerDown.x
                const deltaY = event.clientY - pointerDown.y
                if (Math.abs(deltaX) + Math.abs(deltaY) > 3) dragging = true
                if (dragging) {
                    targetRotationY += deltaX * 0.004
                    targetRotationX = THREE.MathUtils.clamp(targetRotationX + deltaY * 0.003, -0.7, 0.7)
                    pointerDown = { x: event.clientX, y: event.clientY }
                }
            }
            updateHover(event)
        }
        const onPointerUp = (event) => {
            if (pointerDown && !dragging) {
                updateHover(event)
                focusPlanet(hoveredPlanet)
            }
            pointerDown = null
            dragging = false
            if (event.pointerType !== 'touch') updateHover(event)
        }
        const onPointerCancel = () => {
            pointerDown = null
            dragging = false
        }
        const onMotionChange = (event) => { reducedMotion = event.matches }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)
        renderer.domElement.addEventListener('pointermove', onPointerMove)
        renderer.domElement.addEventListener('pointerup', onPointerUp)
        renderer.domElement.addEventListener('pointercancel', onPointerCancel)
        motionPreference.addEventListener?.('change', onMotionChange)

        const resizeObserver = new ResizeObserver(resize)
        resizeObserver.observe(mount)
        resize()

        const render = (time) => {
            const delta = Math.min((time - previousTime) / 1000 || 0, 0.05)
            previousTime = time
            const timeScale = reducedMotion ? 0 : delta
            const damping = 1 - Math.exp(-delta * 5)
            system.rotation.x += (targetRotationX - system.rotation.x) * damping
            system.rotation.y += (targetRotationY - system.rotation.y) * damping
            belt.rotation.y += timeScale * 0.018
            core.rotation.y += timeScale * 0.18
            const pulse = 0.94 + Math.sin(time * 0.0014) * 0.08
            core.scale.setScalar(pulse)
            coreGlow.material.opacity = 0.64 + Math.sin(time * 0.0014) * 0.09

            planetRecords.forEach((record) => {
                const orbitScale = hoveredPlanet === record ? 0.3 : 1
                record.angle += timeScale * record.speed * orbitScale
                record.orbitingBody.position.set(Math.cos(record.angle) * record.radiusX, 0, Math.sin(record.angle) * record.radiusX * 0.78)
                record.orbitingBody.updateWorldMatrix(true, false)
                record.label.position.set(0, record.logoSize * 0.72, 0)
                const highlight = hoveredPlanet === record
                const logoScale = record.logoSize * (highlight ? 1.2 : 1)
                record.logo.scale.set(logoScale, logoScale, 1)
                record.logoMaterial.opacity = highlight ? 1 : 0.92
            })

            cameraTarget.lerp(cameraTargetGoal, damping * 0.72)
            camera.position.lerp(cameraPositionGoal, damping * 0.72)
            camera.lookAt(cameraTarget)
            renderer.render(scene, camera)
            animationFrame = requestAnimationFrame(render)
        }
        animationFrame = requestAnimationFrame(render)

        return () => {
            disposed = true
            cancelAnimationFrame(animationFrame)
            resizeObserver.disconnect()
            motionPreference.removeEventListener?.('change', onMotionChange)
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
            renderer.domElement.removeEventListener('pointermove', onPointerMove)
            renderer.domElement.removeEventListener('pointerup', onPointerUp)
            renderer.domElement.removeEventListener('pointercancel', onPointerCancel)
            textures.forEach((texture) => texture.dispose())
            scene.traverse((object) => {
                if (object.geometry && object.geometry !== debrisGeometry) object.geometry.dispose()
            })
            debrisGeometry.dispose()
            ownedMaterials.forEach((material) => material.dispose())
            stars.geometry.dispose()
            stars.material.dispose()
            debris.material.dispose()
            nebulaTexture.dispose()
            coreGlowTexture.dispose()
            renderer.dispose()
            renderer.domElement.remove()
            focusRef.current = null
        }
    }, [technologies])

    const chooseTechnology = (event) => {
        const index = event.target.value === '' ? null : Number(event.target.value)
        if (index === null) {
            focusRef.current?.(null)
            return
        }
        focusRef.current?.(index)
    }

    const activeTechnology = activeIndex === null ? null : technologies[activeIndex]

    return (
        <div className="tech-orbit-wrap">
            <div className="tech-orbit-stage" ref={mountRef} />
            <div className="tech-orbit-readout">
                <div className="tech-orbit-readout-copy" aria-live="polite">
                    <span className="tech-orbit-readout-kicker">{activeTechnology ? activeTechnology.role : 'Full-stack / backend core'}</span>
                    <strong>{activeTechnology ? activeTechnology.name : 'Choose a technology'}</strong>
                    <p>{activeTechnology ? activeTechnology.note : 'Drag to tilt the system. Select a logo to bring it into focus.'}</p>
                </div>
                <label className="tech-orbit-select-label">
                    <span>Focus on</span>
                    <select value={activeIndex ?? ''} onChange={chooseTechnology} aria-label="Focus on a technology">
                        <option value="">Choose technology</option>
                        {technologies.map((technology, index) => <option value={index} key={technology.id ?? technology.name}>{technology.name}</option>)}
                    </select>
                </label>
            </div>
        </div>
    )
}

export default TechOrbit