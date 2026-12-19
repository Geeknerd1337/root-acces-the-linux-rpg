import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Object3D, MathUtils, PerspectiveCamera } from 'three'
import { leanMs } from '@/shared/motion'
import { poses, limits, type SceneProps } from './presentation'
export function Camera({ state, look, sensitivity, reduced }: SceneProps) {
  const { camera, invalidate, size } = useThree()
  const pose = useMemo(() => new Object3D(), [])
  const motion = useRef({ start: 0, yaw: 0, pitch: 0, home: 0, from: new PerspectiveCamera() })
  useLayoutEffect(() => {
    const m = motion.current
    if (camera instanceof PerspectiveCamera) m.from.copy(camera)
    m.start = performance.now()
    if (!state.moving) {
      const [eye, at, fov] = poses[state.target]
      camera.position.set(...eye)
      camera.lookAt(...at)
      if (camera instanceof PerspectiveCamera) camera.fov = fov
    }
    m.yaw = m.pitch = 0
    invalidate()
  }, [state.target, state.moving, camera, invalidate])
  useFrame(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const m = motion.current,
      input = look.current
    const [eye, target, fov] = poses[state.target]
    const now = performance.now(),
      dt = Math.min(0.05, (now - m.start) / 1000)
    pose.position.set(...eye)
    pose.lookAt(2 * eye[0] - target[0], 2 * eye[1] - target[1], 2 * eye[2] - target[2])
    let t = 1
    if (state.moving && !reduced) {
      t = MathUtils.smoothstep(now - m.start, 0, leanMs * 0.95)
      if (t < 1) invalidate()
    } else if (state.target === 'room') {
      m.start = now
      if (input.home !== m.home) {
        m.home = input.home
        m.yaw = m.pitch = 0
      }
      const speed = (dt * limits.speed * sensitivity) / 100
      m.yaw = MathUtils.clamp(m.yaw - input.x * speed - input.step * 0.48, -limits.yaw, limits.yaw)
      input.step = 0
      m.pitch = MathUtils.clamp(m.pitch - input.y * speed, -limits.down, limits.up)
      pose.rotateOnWorldAxis(Object3D.DEFAULT_UP, m.yaw)
      pose.rotateX(m.pitch)
      t = reduced ? 1 : 1 - Math.exp(-dt * 14)
      if (
        camera.quaternion.angleTo(pose.quaternion) > 0.0004 ||
        Math.abs(camera.fov - (fov + Math.max(0, 1.45 - size.width / size.height) * 21)) > 0.01
      )
        invalidate()
      m.from.copy(camera)
    }
    camera.position.lerpVectors(m.from.position, pose.position, t)
    camera.quaternion.slerpQuaternions(m.from.quaternion, pose.quaternion, t)
    camera.fov = MathUtils.lerp(
      m.from.fov,
      fov + (state.target === 'room' ? Math.max(0, 1.45 - size.width / size.height) * 21 : 0),
      t,
    )
    camera.updateProjectionMatrix()
  })
  return null
}
