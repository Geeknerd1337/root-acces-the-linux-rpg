import { useMemo, useEffect } from 'react'
import { phosphor } from './textures'
import type { SceneProps } from './presentation'
import fragmentShader from './phosphor.frag?raw'
const vertexShader = `
varying vec2 screenUv;
void main(){
 screenUv=uv;
 vec3 p=position;
 vec2 q=uv*2.0-1.0;
 p.z+=.009*(1.0-q.x*q.x)*(1.0-q.y*q.y);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
}`
export function Display({ on, mail, lamp, dusk }: SceneProps) {
  const atlas = useMemo(() => phosphor(on, mail), [on, mail])
  useEffect(() => () => atlas.dispose(), [atlas])
  const uniforms = useMemo(
    () => ({
      atlas: { value: atlas },
      power: { value: on ? 1 : 0.54 },
      lightOn: { value: Number(lamp) },
      dusk: { value: Number(dusk) },
    }),
    [atlas, on, lamp, dusk],
  )
  return (
    <>
      <mesh position={[-0.04, 0.303, 0.131]}>
        <planeGeometry args={[0.41, 0.311, 32, 24]} />
        <shaderMaterial {...{ vertexShader, fragmentShader, uniforms }} />
      </mesh>
      <mesh position={[0.124, 0.105, 0.112]}>
        <planeGeometry args={[0.012, 0.004]} />
        <meshBasicMaterial color={mail ? '#ffb322' : on ? '#9ffd7b' : '#c27d25'} />
      </mesh>
      <mesh position={[0.51, 0.213, 0.151]}>
        <planeGeometry args={[0.049, 0.005]} />
        <meshBasicMaterial color={on ? (dusk ? '#ff9975' : '#abe14c') : '#494438'} />
      </mesh>
    </>
  )
}
