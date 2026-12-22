/**
 * Supported image file extensions. Detection is case-insensitive and tolerates
 * query strings or hashes appended to the path.
 */
const IMAGE_EXTENSION_RE = /\.(png|jpe?g|webp|gif|avif|svg|ico|bmp)(?:[?#].*)?$/i

/**
 * Check whether a path points to an image file.
 *
 * @param   {string}  path - File path or URL path.
 * @returns {boolean}        True when the path has a supported image extension.
 */
export const isImagePath = (path: string): boolean => IMAGE_EXTENSION_RE.test(path)
