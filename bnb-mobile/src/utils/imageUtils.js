/**
 * Image utility functions for handling various image URL formats
 */

/**
 * Gets the correct image URL from various possible field names
 * @param {Object} item - The object containing image data
 * @returns {string|null} The image URL or null if not found
 */
export const getImageUrl = (item) => {
  if (!item) return null;
  
  // Try different possible field names in order of preference
  return item.image_url || 
         item.imageUrl || 
         item.image || 
         item.profile_picture_url || 
         item.profilePictureUrl ||
         item.photo_url ||
         item.photoUrl ||
         item.avatar ||
         (item.images && item.images.length > 0 && item.images[0]) ||
         null;
};

/**
 * Gets the host profile picture URL
 * @param {Object} host - The host object
 * @returns {string|null} The host image URL or null if not found
 */
export const getHostImageUrl = (host) => {
  if (!host) return null;
  
  return getImageUrl(host);
};

/**
 * Safely creates an Image source object
 * @param {Object|string} imageData - The image data
 * @returns {Object} The source object for React Native Image component
 */
export const createImageSource = (imageData) => {
  const imageUrl = typeof imageData === 'string' ? imageData : getImageUrl(imageData);
  
  if (!imageUrl) {
    // Return a placeholder or empty source
    return { uri: 'https://via.placeholder.com/400x300/cccccc/666666?text=No+Image' };
  }
  
  return { uri: imageUrl };
};

/**
 * Handles image loading errors gracefully
 * @param {Function} onError - Error callback function
 * @param {string} fallbackUrl - Fallback image URL
 * @returns {Function} Error handler function
 */
export const createImageErrorHandler = (onError, fallbackUrl = null) => {
  return (error) => {
    console.warn('Image loading error:', error);
    if (onError) onError(error);
  };
};
