import { artistProfilesByStudentNumber, collectionsByStudentNumber } from './studentCollections'
import { resolveArtworkAssetUrl } from '../utils/artworkAssetUrl'

// One physical exhibition frame per student. The floor split is intentionally
// flexible so frames can be curated onto less-used walls as the exhibition grows.
const ARTWORK_FRAME_WIDTH = 6
const ARTWORK_FRAME_GAP = 3
const evenlySpacedFrames = (start, end, count) => {
  const occupiedLength = count * ARTWORK_FRAME_WIDTH + (count - 1) * ARTWORK_FRAME_GAP
  const endMargin = (end - start - occupiedLength) / 2

  return Array.from({ length: count }, (_, index) => (
    start + endMargin + ARTWORK_FRAME_WIDTH / 2 + index * (ARTWORK_FRAME_WIDTH + ARTWORK_FRAME_GAP)
  ))
}

const northSouthCenters = [
  evenlySpacedFrames(-28, -10, 1)[0],
  ...evenlySpacedFrames(-10, 14, 2),
  evenlySpacedFrames(14, 28, 1)[0],
]
const westPerimeterCenters = [
  ...evenlySpacedFrames(-28, -0.4, 2),
  ...evenlySpacedFrames(0.4, 28, 2),
]
const eastPerimeterCenters = evenlySpacedFrames(-28, 28, 4)
const westDividerPositiveCenters = evenlySpacedFrames(7, 28, 2)
const eastDividerNegativeCenters = evenlySpacedFrames(-28, -7, 2)
const backWallCenter = evenlySpacedFrames(-27.5, -13, 1)[0]
const filenameLabel = (source) => {
  if (!source) return ''
  const filename = decodeURIComponent(source.split('/').pop())
  return filename.replace(/\.[^.]+$/, '')
}

const placements = [
  // Swap the full Student 1 / Ella Austria frame placements.
  [-27.4, westPerimeterCenters[3], Math.PI / 2, 0],
  // Other frames retain their positions on the long crosswall bay.
  [backWallCenter, -0.6, Math.PI, 0],
  [backWallCenter, 0.6, 0, 1],
  [backWallCenter, -0.6, Math.PI, 1],

  // Keep the stair-side x=14 positive-Z run clear and use the other divider runs.
  ...evenlySpacedFrames(-28, -7, 2).map((z) => [-9.4, z, Math.PI / 2, 0]),
  [-9.4, evenlySpacedFrames(7, 28, 1)[0], Math.PI / 2, 1],
  // Students 8 and 15 share the north run on the upper east divider, away from the stairs.
  [13.5, eastDividerNegativeCenters[1], -Math.PI / 2, 1],

  // Perimeter placements follow the clear bays between divider intersections.
  ...northSouthCenters.map((x) => [x, -27.4, 0, 0]),
  // Rehouse the two south-wall neighbors on the west divider to clear the row beside Jaycel.
  ...northSouthCenters.map((x, index) => {
    if (index === 0) return [-9.4, westDividerPositiveCenters[0], Math.PI / 2, 0]
    if (index === 2) return [13.5, eastDividerNegativeCenters[0], -Math.PI / 2, 1]
    if (index === 3) return [-9.4, westDividerPositiveCenters[1], Math.PI / 2, 0]
    if (index === 1) return [13.5, eastDividerNegativeCenters[1], -Math.PI / 2, 0]
    return [x, 27.4, Math.PI, 0]
  }),
  ...westPerimeterCenters.map((z, index) => {
    if (index === 2) return [13.5, eastDividerNegativeCenters[0], -Math.PI / 2, 0]
    if (index === 3) return [-4, -0.6, Math.PI, 0]
    return [-27.4, z, Math.PI / 2, 0]
  }),
  ...eastPerimeterCenters.map((z) => [27.4, z, -Math.PI / 2, 0]),
  ...northSouthCenters.map((x) => [x, -27.4, 0, 1]),
  ...northSouthCenters.map((x) => [x, 27.4, Math.PI, 1]),
  ...westPerimeterCenters.map((z) => [-27.4, z, Math.PI / 2, 1]),
  ...eastPerimeterCenters.map((z) => [27.4, z, -Math.PI / 2, 1]),
]

export const studentFrames = placements.map(([x, z, rotationY, floor], index) => {
  const studentNumber = index + 1
  const studentId = `student-${String(studentNumber).padStart(2, '0')}`
  const studentName = `Student ${String(studentNumber).padStart(2, '0')}`
  const customCollection = collectionsByStudentNumber[studentNumber]
  const artistProfile = artistProfilesByStudentNumber[studentNumber]
  const firstWork = customCollection?.[0]
  const filenameBasedLabel = firstWork?.id === 'artwork-img-0417'
    ? filenameLabel(firstWork.image)
    : ''

  return {
    ...(firstWork ?? {}),
    id: index + 1,
    image: resolveArtworkAssetUrl(firstWork?.thumbnail ?? firstWork?.image ?? null),
    studentId,
    studentName,
    displayLabel: filenameBasedLabel || (firstWork?.artist || studentName).toLocaleUpperCase('en'),
    preserveDisplayLabelCase: Boolean(filenameBasedLabel),
    artistProfile,
    floor: floor === 0 ? 'ground' : 'upper',
    position: [x, floor === 0 ? 2.8 : 8.3, z],
    rotation: [0, rotationY, 0],
    initialCollectionIndex: 0,
    collection: customCollection?.map((work) => ({
      ...work,
      image: resolveArtworkAssetUrl(work.image),
      thumbnail: resolveArtworkAssetUrl(work.thumbnail),
      mediaUrl: resolveArtworkAssetUrl(work.mediaUrl),
    })) ?? [],
  }
})

const addedImageArtworkDefinitions = [
  {
    id: 'new-artwork-01-75e0a53c',
    image: '/images/artworks/75e0a53c-6688-488a-a8c2-85ae5b01e855.jpg',
    position: [-27.4, 2.8, westPerimeterCenters[2]],
    rotation: [0, Math.PI / 2, 0],
  },
  {
    id: 'new-artwork-02-14afc2bb',
    image: '/images/artworks/14afc2bb-8beb-4be5-8a2a-5e7d7305040e.jpg',
    position: [21, 2.8, 27.4],
  },
  // Mount these on the free faces of the walls around Precious Leigh Arao's
  // room. Their opposite faces remain unchanged for the existing frames.
  {
    id: 'new-artwork-03-messenger-0c244090',
    image: '/images/artworks/Messenger_creation_0C244090-B822-41C4-8428-8DEB25634036.jpeg',
    position: [-10.6, 2.8, 13],
    rotation: [0, -Math.PI / 2, 0],
  },
  {
    id: 'new-artwork-04-messenger-d7a7d239',
    image: '/images/artworks/Messenger_creation_D7A7D239-D71C-40C2-BC2E-D705A37C0475.jpeg',
    position: [-10.6, 2.8, 22],
    rotation: [0, -Math.PI / 2, 0],
  },
  {
    id: 'new-artwork-05-messenger-140356e7',
    image: '/images/artworks/Messenger_creation_140356E7-09A0-4A6E-B38A-4780C26C78FC.jpeg',
    position: [backWallCenter, 2.8, 0.6],
    rotation: [0, 0, 0],
  },
]

const registeredArtworkImages = new Set(studentFrames.map((frame) => frame.image).filter(Boolean))
const uniqueNewArtworkFrames = addedImageArtworkDefinitions.reduce((frames, artwork) => {
  const image = resolveArtworkAssetUrl(artwork.image)
  if (registeredArtworkImages.has(image)) return frames
  registeredArtworkImages.add(image)

  frames.push({
    ...artwork,
    image,
    studentName: '',
    displayLabel: '',
    preserveAspectRatio: true,
    floor: 'ground',
    rotation: artwork.rotation ?? [0, Math.PI, 0],
    initialCollectionIndex: 0,
    collection: [{
      id: artwork.id,
      title: '',
      artist: '',
      mediaType: 'image',
      image,
      isFullFrameArtwork: true,
    }],
  })

  return frames
}, [])

// Additional artwork frames do not change the student count or classmate navigation.
const additionalVideoArtwork = {
  id: 'artwork-2b-video',
  title: '2B',
  artist: '2B',
  year: '2026',
  category: 'Student video',
  medium: 'MP4 video',
  mediaType: 'video',
  mediaUrl: resolveArtworkAssetUrl('/images/artworks/compilation%20of%20performances.mp4'),
  isFullFrameArtwork: true,
  isPreviewHidden: true,
}

export const additionalArtworkFrames = [
  {
    id: 'artwork-frame-2b-video',
    studentId: 'artwork-2b-video',
    studentName: '2B',
    displayLabel: 'COMPILATION PERFORMANCE',
    floor: 'ground',
    position: [-19, 2.8, 27.4],
    rotation: [0, Math.PI, 0],
    initialCollectionIndex: 0,
    image: null,
    collection: [additionalVideoArtwork],
  },
  ...uniqueNewArtworkFrames,
]

export const galleryFrames = [...studentFrames, ...additionalArtworkFrames]

const groundFloorFrames = studentFrames.filter((frame) => frame.floor === 'ground')
const upperFloorFrames = studentFrames.filter((frame) => frame.floor === 'upper')
const uniqueStudents = new Set(studentFrames.map((frame) => frame.studentId))

if (
  studentFrames.length !== 40 ||
  groundFloorFrames.length + upperFloorFrames.length !== 40 ||
  uniqueStudents.size !== 40 ||
  studentFrames.some((frame) => !Array.isArray(frame.collection))
) {
  throw new Error('The gallery must have exactly one frame per student across both floors.')
}
