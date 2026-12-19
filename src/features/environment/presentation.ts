export type View = 'room' | 'computer' | 'manual' | 'tower' | 'delivery'
export type Presentation = { target: View; moving: boolean }
export function navigate(state: Presentation, action: View | 'settle' | 'fallback'): Presentation {
  if (action === 'fallback') return { target: 'computer', moving: false }
  if (action === 'settle') return { ...state, moving: false }
  if (state.moving || state.target === action || (state.target !== 'room' && action !== 'room'))
    return state
  return { target: action, moving: true }
}
export interface SceneProps {
  state: Presentation
  reduced: boolean
  low: boolean
  lamp: boolean
  on: boolean
  mail: boolean
  dusk: boolean
  opened: boolean
  sensitivity: number
  interact: (id: Interaction) => void
  hover: (id?: Interaction) => void
  fail: () => void
  ready: (loaded: boolean) => void
  look: React.RefObject<{ x: number; y: number; home: number; step: number; wake: () => void }>
}
export type Interaction = Exclude<View, 'room'> | 'lamp'
export const labels = {
  computer: 'Use computer',
  manual: 'Read handbook',
  tower: 'Inspect tower',
  delivery: 'Inspect delivery',
  lamp: 'Switch lamp',
}
type Point = [number, number, number]
export const zones: Record<Interaction, [Point, Point]> = {
  computer: [
    [-0.04, 0.27, -0.04],
    [0.51, 0.5, 0.335],
  ],
  manual: [
    [-0.45, 0.023, 0.29],
    [0.245, 0.05, 0.301],
  ],
  lamp: [
    [-0.535, 0.51, -0.02],
    [0.28, 0.25, 0.29],
  ],
  tower: [
    [0.51, 0.263, -0.08],
    [0.22, 0.53, 0.45],
  ],
  delivery: [
    [1.185, 0.135, 0.04],
    [0.436, 0.32, 0.38],
  ],
}
export const targets = [
  ...(Object.keys(zones) as Interaction[]).map((id) => ({
    id,
    position: zones[id][0],
    size: zones[id][1],
  })),
  {
    id: 'lamp' as const,
    position: [-0.634, 0.048, -0.125] as Point,
    size: [0.244, 0.095, 0.246] as Point,
  },
]
export const poses: Record<View, [Point, Point, number]> = {
  room: [[0, 0.615, 1.196], [0, 0.164, -0.08], 50],
  computer: [[-0.04, 0.302, 0.294], [-0.04, 0.302, 0.1], 43],
  manual: [[-0.397, 0.445, 0.59], [-0.33, 0.02, 0.29], 44],
  tower: [[0.251, 0.36, 0.729], [0.624, 0.26, 0.1], 53],
  delivery: [[0.769, 0.613, 0.62], [1.32, 0.115, 0.05], 48],
}
export const limits = { yaw: 1.1, up: 0.33, down: 0.42, edge: 0.105, speed: 0.81 }
