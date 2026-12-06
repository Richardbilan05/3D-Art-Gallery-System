export const GALLERY_DIMENSIONS = {
  minX: -28,
  maxX: 28,
  minZ: -28,
  maxZ: 28,
  floorHeight: 5.5,
  groundCeiling: 5.45,
  upperCeiling: 11.5,
  wallThickness: 0.8,
  wallHeight: 6,
}

export const STAIR_LAYOUT = {
  // Align the white stair flight beside the east gallery divider.
  minX: 9.6,
  maxX: 13.6,
  minZ: 9.5,
  maxZ: 19.5,
  steps: 11,
  rise: 0.5,
  treadRun: 0.7,
  approachLength: 0.8,
  landingLength: 1.5,
}

const wallX = (id, x, minZ, maxZ, minY, maxY) => ({
  id,
  minX: x - GALLERY_DIMENSIONS.wallThickness / 2,
  maxX: x + GALLERY_DIMENSIONS.wallThickness / 2,
  minZ,
  maxZ,
  minY,
  maxY,
})

const wallZ = (id, z, minX, maxX, minY, maxY) => ({
  id,
  minX,
  maxX,
  minZ: z - GALLERY_DIMENSIONS.wallThickness / 2,
  maxZ: z + GALLERY_DIMENSIONS.wallThickness / 2,
  minY,
  maxY,
})

const floorWalls = (level, minY, maxY) => [
  // Two wide, aligned doors connect the west, stair, and east galleries.
  wallX(`${level}-west-gallery-north`, -10, -28, -7, minY, maxY),
  wallX(`${level}-west-gallery-south`, -10, 7, 28, minY, maxY),
  wallX(`${level}-east-gallery-north`, 14, -28, -7, minY, maxY),
  wallX(`${level}-east-gallery-south`, 14, 7, 28, minY, maxY),

  // A short cross wall creates two calm west galleries with a clear doorway.
  wallZ(`${level}-west-crosswall-north`, 0, -27.5, -13, minY, maxY),
  wallZ(`${level}-west-crosswall-south`, 0, -7, -1, minY, maxY),
]

export const GALLERY_WALLS = [
  // Continuous perimeter walls span both stories; their collision bounds use
  // the same dimensions, so no floor or ceiling edge is left exposed.
  wallX('west-perimeter', -28, -28, 28, 0, GALLERY_DIMENSIONS.upperCeiling),
  wallX('east-perimeter', 28, -28, 28, 0, GALLERY_DIMENSIONS.upperCeiling),
  wallZ('north-perimeter', -28, -28, 28, 0, GALLERY_DIMENSIONS.upperCeiling),
  wallZ('south-perimeter', 28, -28, 28, 0, GALLERY_DIMENSIONS.upperCeiling),
  ...floorWalls('ground', 0, GALLERY_DIMENSIONS.groundCeiling),
  // Upper dividers overlap the deck edge slightly so there is no visible seam.
  ...floorWalls('upper', GALLERY_DIMENSIONS.groundCeiling, GALLERY_DIMENSIONS.upperCeiling),
  {
    ...wallZ(
      'upper-stair-south-guardrail',
      STAIR_LAYOUT.minZ,
      STAIR_LAYOUT.minX,
      STAIR_LAYOUT.maxX,
      GALLERY_DIMENSIONS.floorHeight,
      GALLERY_DIMENSIONS.floorHeight + 1.15
    ),
    minZ: STAIR_LAYOUT.minZ - 0.06,
    maxZ: STAIR_LAYOUT.minZ + 0.06,
    kind: 'guardrail',
  },
]
