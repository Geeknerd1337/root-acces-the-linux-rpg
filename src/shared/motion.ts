export const leanMs = 740
const slide = (x: number, y: number, duration: number) => ({
  initial: { opacity: 0, x, y },
  animate: { opacity: 1, x: 0, y: 0 },
  transition: { duration },
})
export const appear = slide(0, 0, 0.16)
export const screenIn = slide(0, 6, 0.3)
export const drawerSlide = {
  open: { x: '0%' },
  closed: { x: '110%' },
}
export const drawerTiming = { duration: 0.22, ease: 'easeOut' as const }
export const transmission = slide(0, -14, 0.22)
export const placeBook = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.17 },
}
export const pageTurn = {
  variants: {
    entering: (d: number) => ({ opacity: 0, rotateY: d === 1 ? 30 : -72 }),
    resting: { opacity: 1, rotateY: 0 },
    leaving: (d: number) => ({
      opacity: 0,
      rotateY: d === 1 ? -72 : 30,
      pointerEvents: 'none' as const,
    }),
  },
  initial: 'entering',
  animate: 'resting',
  exit: 'leaving',
  transition: { duration: 0.23 },
}
export const notify = slide(-20, 0, 0.24)
export const reward = slide(0, 6, 0.2)
export const equipment = slide(0, 0, 0.55)
export const stamp = {
  initial: { scale: 1.4, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  transition: { duration: 0.19, delay: 0.12 },
}
