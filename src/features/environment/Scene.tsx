import { PCFShadowMap } from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { Lighting } from './Lighting'
import { Display } from './Display'
import { Assets } from './Assets'
import { Camera } from './Camera'
import { targets, poses, type SceneProps } from './presentation'

function World(props: SceneProps) {
  const { gl, invalidate } = useThree()
  const { fail, hover, interact, state, look, ready } = props
  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', fail)
    const input = look.current
    input.wake = invalidate
    ready(true)
    return () => {
      canvas.removeEventListener('webglcontextlost', fail)
      input.wake = () => {}
    }
  }, [fail, invalidate, gl, look, ready])
  return (
    <>
      <Camera {...props} />
      <Lighting {...props} />
      <Display {...props} />
      <Assets {...props} />
      {state.target === 'room' &&
        !state.moving &&
        targets.map(({ id, position, size }, index) => (
          <mesh
            key={index}
            position={position}
            onPointerOver={(e) => {
              e.stopPropagation()
              hover(id)
            }}
            onPointerOut={() => hover()}
            onClick={(e) => {
              e.stopPropagation()
              if (!state.moving && state.target === 'room') interact(id)
            }}
          >
            <boxGeometry args={size} />
            <meshBasicMaterial visible={false} />
          </mesh>
        ))}
    </>
  )
}
export default function Scene(props: SceneProps) {
  return (
    <Canvas
      shadows={props.low ? false : { type: PCFShadowMap }}
      frameloop={props.state.target === 'computer' && !props.state.moving ? 'never' : 'demand'}
      camera={{ position: poses.room[0], near: 0.015, far: 16, fov: 50 }}
      dpr={props.low ? 0.75 : [1.1, 1.35]}
      gl={{ antialias: !props.low }}
    >
      <World {...props} />
    </Canvas>
  )
}
