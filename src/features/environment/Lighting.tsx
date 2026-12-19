import { useEffect, useMemo } from 'react'
import { AdditiveBlending, Object3D } from 'three'
import type { SceneProps } from './presentation'
import { night, contact, glow, print } from './textures'
export function Lighting({ lamp, on, low, dusk }: SceneProps) {
  const aim = useMemo(() => {
    const o = new Object3D()
    o.position.set(-0.28, -0.1, 0.21)
    return o
  }, [])
  const poster = useMemo(print, [])
  const sky = useMemo(night, [])
  const halo = useMemo(glow, [])
  const ao = useMemo(contact, [])
  useEffect(
    () => () => {
      poster.dispose()
      sky.dispose()
      ao.dispose()
      halo.dispose()
    },
    [sky, ao, halo, poster],
  )
  return (
    <>
      <hemisphereLight args={['#9cc4ff', '#64504e', 0.41]} />
      <directionalLight position={[2.5, 3, -3]} color="#76afff" intensity={1.06} />
      <pointLight position={[0.81, 0.38, -0.66]} color="#589cff" intensity={0.67} distance={2.85} />
      <pointLight
        position={[-0.305, 0.44, 0.546]}
        color="#ffc180"
        intensity={lamp ? 0.39 : 0}
        distance={2.35}
        decay={1.38}
      />
      <pointLight
        position={[0.935, 0.612, 0.807]}
        color={lamp ? '#ffddbb' : '#9bb3e9'}
        intensity={lamp ? 0.49 : 0.26}
        distance={1.84}
        decay={1.06}
      />
      <pointLight
        position={[-0.697, 0.661, -0.477]}
        color={lamp ? '#ffac62' : '#88b3fc'}
        intensity={lamp ? 0.48 : 0.16}
        distance={1.52}
      />
      <pointLight
        position={[0, 0.32, 0.34]}
        color={dusk ? '#ff9980' : '#ffab4a'}
        intensity={on ? 0.162 : 0.036}
        distance={1.03}
      />
      <primitive object={aim} />
      <spotLight
        position={[-0.535, 0.449, -0.006]}
        color="#ffb465"
        intensity={lamp ? 1.06 : 0}
        distance={1.69}
        decay={1.65}
        target={aim}
        angle={1.31}
        penumbra={0.67}
        castShadow={!low}
        shadow-autoUpdate={false}
        shadow-needsUpdate={true}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.035}
        shadow-camera-far={2}
        shadow-bias={-0.0003}
        shadow-normalBias={0.0015}
        shadow-radius={3}
      />
      <pointLight
        position={[-0.491, 0.398, 0.157]}
        color="#ff903d"
        distance={0.92}
        intensity={lamp ? 0.135 : 0}
      />
      {lamp && (
        <sprite position={[-0.54, 0.434, 0.117]} scale={[0.535, 0.178, 1]}>
          <spriteMaterial
            map={halo}
            depthWrite={false}
            transparent
            opacity={0.64}
            blending={AdditiveBlending}
          />
        </sprite>
      )}
      <mesh position={[-0.54, 0.45, -0.028]} scale={[0.132, 0.042, 0.132]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial toneMapped={false} color={lamp ? '#fff2b6' : '#514837'} />
      </mesh>
      <mesh position={[-2.224, 0.43, -0.06]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.824, 0.618]} />
        <meshBasicMaterial map={poster} color={lamp ? '#99765c' : '#415479'} />
      </mesh>
      <mesh position={[0.901, 0.598, -1.414]}>
        <planeGeometry args={[1.66, 1.315]} />
        <meshBasicMaterial map={sky} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.0005, -0.045]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2, 1.25]} />
        <meshBasicMaterial map={ao} transparent depthWrite={false} />
      </mesh>
    </>
  )
}
