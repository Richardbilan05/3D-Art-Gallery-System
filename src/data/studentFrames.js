import { artworks } from './artworks'
import { collectionsByStudentNumber } from './studentCollections'

// One physical exhibition frame per student: 25 downstairs and 15 upstairs.
const placements = [
  // Ground floor: four balanced perimeter runs plus the accessible divider walls.
  ...[-18, -6, 6, 18].map((z) => [-27.4, z, Math.PI / 2, 0]),
  ...[-18, -6, 6, 18].map((z) => [27.4, z, -Math.PI / 2, 0]),
  ...[-24, -17, -10].map((z) => [-9.4, z, Math.PI / 2, 0]),
  ...[13, 22].map((z) => [-9.4, z, Math.PI / 2, 0]),
  ...[-24, -17, -10].map((z) => [13.5, z, -Math.PI / 2, 0]),
  // Front and rear walls are interrupted by divider walls at x=-10 and x=14.
  // Keep the end frames centered in the clear wall bays instead of letting
  // their borders slip behind those divider corners.
  ...[-19, -6, 6, 21].map((x) => [x, -27.4, 0, 0]),
  ...[-19, -6, 6, 21].map((x) => [x, 27.4, Math.PI, 0]),
  [-20, -0.6, Math.PI, 0],

  // Upper west wall meets a crosswall at z=0, so use the centers of its two
  // unobstructed wall bays instead of mounting a frame over that junction.
  ...[-17.5, 17.5].map((z) => [-27.4, z, Math.PI / 2, 1]),
  // Keep the east perimeter frames evenly spaced along its uninterrupted run.
  ...[-18, 0, 18].map((z) => [27.4, z, -Math.PI / 2, 1]),
  [-9.4, -18, Math.PI / 2, 1], [-9.4, 18, Math.PI / 2, 1],
  [13.5, -18, -Math.PI / 2, 1],
  // Center one frame in each clear bay between the divider wall intersections.
  ...[-19.2, 2, 21.2].map((x) => [x, -27.4, 0, 1]),
  ...[-19.2, 2, 21.2].map((x) => [x, 27.4, Math.PI, 1]),
  [-20, -0.6, Math.PI, 1],
]

export const studentFrames = placements.map(([x, z, rotationY, floor], index) => {
  const studentNumber = index + 1
  const studentId = `student-${String(studentNumber).padStart(2, '0')}`
  const studentName = `Student ${String(studentNumber).padStart(2, '0')}`
  const seed = artworks[(studentNumber - 1) % artworks.length]
  const customCollection = collectionsByStudentNumber[studentNumber]
  const defaultPrimaryWork = studentNumber <= artworks.length
    ? { ...seed, artist: studentName }
    : {
        id: 100 + studentNumber,
        title: `Color Study ${String(studentNumber).padStart(2, '0')}`,
        artist: studentName,
        year: '2026',
        category: 'Student exhibition',
        medium: 'Digital artwork',
        description: "A student exhibition placeholder. Replace this image, title, and description with the student's own artwork details.",
        image: `/images/artworks/student-${String(studentNumber).padStart(2, '0')}.svg`,
        color: '#d9c9b7',
      }
  const primaryWork = customCollection?.[0] ?? defaultPrimaryWork

  const defaultSecondWork = {
    id: `${studentId}-work-02`,
    title: `Color Study ${String(studentNumber).padStart(2, '0')} · II`,
    artist: studentName,
    year: '2026',
    category: 'Student exhibition',
    medium: 'Digital artwork',
    description: 'A second placeholder work in this student’s independent collection. Replace it with the student’s image and description.',
    image: `/images/artworks/collection-02-student-${String(studentNumber).padStart(2, '0')}.svg`,
  }
  const secondWork = customCollection?.[1] ?? defaultSecondWork

  return {
    ...primaryWork,
    id: index + 1,
    studentId,
    studentName,
    displayLabel: (customCollection ? customCollection[0].artist : studentName).toLocaleUpperCase('en'),
    floor: floor === 0 ? 'ground' : 'upper',
    position: [x, floor === 0 ? 2.8 : 8.3, z],
    rotation: [0, rotationY, 0],
    initialCollectionIndex: 0,
    collection: customCollection ?? [
      { ...primaryWork, id: `${studentId}-work-01`, studentName },
      { ...secondWork, studentName },
    ],
  }
})

const groundFloorFrames = studentFrames.filter((frame) => frame.floor === 'ground')
const upperFloorFrames = studentFrames.filter((frame) => frame.floor === 'upper')
const uniqueStudents = new Set(studentFrames.map((frame) => frame.studentId))

if (
  studentFrames.length !== 40 ||
  groundFloorFrames.length !== 25 ||
  upperFloorFrames.length !== 15 ||
  uniqueStudents.size !== 40 ||
  studentFrames.some((frame) => frame.collection.length < 2)
) {
  throw new Error('The gallery must have exactly one frame per student: 25 ground-floor frames and 15 upper-floor frames.')
}
