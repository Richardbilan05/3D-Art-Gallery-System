export function calculateArtworkPagination(imageWidth, imageHeight, frameWidth, frameHeight) {
  const hasValidDimensions = [imageWidth, imageHeight, frameWidth, frameHeight]
    .every((dimension) => Number.isFinite(dimension) && dimension > 0)

  if (!hasValidDimensions) {
    return { pageCount: 1, renderedHeight: 0, finalSectionHeight: 0 }
  }

  const renderedHeight = (imageHeight / imageWidth) * frameWidth
  const pageCount = renderedHeight > frameHeight + 1
    ? Math.ceil(renderedHeight / frameHeight)
    : 1
  const finalSectionHeight = renderedHeight - ((pageCount - 1) * frameHeight)

  return { pageCount, renderedHeight, finalSectionHeight }
}
