import { useGLTF } from '@react-three/drei'
import { finish } from './textures'
import { useMemo, useEffect } from 'react'
import { Mesh, MeshStandardMaterial } from 'three'
import type { SceneProps } from './presentation'

export function Assets({ opened, dusk }: SceneProps) {
  const { scene } = useGLTF('/models/workstation.glb', false, false)
  const model = useMemo(() => {
    const group = scene.clone()
    const plastic = finish(false),
      wood = finish(true)
    const materials = new Map<MeshStandardMaterial, MeshStandardMaterial>()
    for (const asset of group.children) {
      asset.traverse((part) => {
        if (part instanceof Mesh) {
          const source = part.material as MeshStandardMaterial
          if (!materials.has(source)) {
            const mat = source.clone()
            if (
              /Walnut|Oak/.test(mat.name) ||
              /ABS|Kraft|Linen|Paper|Plaster|Felt/.test(mat.name)
            ) {
              const timber = /Walnut|Oak/.test(mat.name)
              const surface = timber ? wood : plastic
              mat.map = mat.roughnessMap = surface.tex
              mat.normalMap = surface.detail
              mat.normalScale.setScalar(timber ? 0.39 : 0.3)
            }
            materials.set(source, mat)
          }
          part.material = materials.get(source)!
          part.receiveShadow = true
          part.castShadow = ![
            'Asset_Lamp',
            'Asset_Desk',
            'Asset_Room',
            'Asset_Window',
            'Asset_Bookcase',
          ].includes(asset.name)
        }
      })
    }
    return { assets: group.children.slice(), materials, wood, plastic }
  }, [scene])
  useEffect(
    () => () => {
      for (const finish of [model.wood, model.plastic]) {
        finish.tex.dispose()
        finish.detail.dispose()
      }
      model.materials.forEach((mat) => mat.dispose())
    },
    [model],
  )
  for (const [source, mat] of model.materials) {
    mat.color.copy(source.color)
    if (dusk) {
      if (mat.name === 'ABS_Aged') mat.color.set('#805b9c')
      if (mat.name === 'ABS_Edge' || mat.name === 'Felt') mat.color.set('#452e5d')
      if (mat.name === 'ABS_Ivory') mat.color.set('#eeae74')
    }
  }
  return (
    <group dispose={null}>
      {model.assets.map((asset) => (
        <primitive
          key={asset.name}
          object={asset}
          visible={
            asset.name === 'Asset_Packing' ? !opened : asset.name === 'Asset_Spares' ? opened : true
          }
        />
      ))}
    </group>
  )
}
