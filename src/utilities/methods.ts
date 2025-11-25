let baseZIndex = 3000
let currentZIndex = baseZIndex

export function getNextZIndex(): number {
  currentZIndex += 1
  return currentZIndex
}

export function getCurrentZIndex(): number {
  return currentZIndex
}

export function resetZIndex(): void {
  currentZIndex = baseZIndex
}
