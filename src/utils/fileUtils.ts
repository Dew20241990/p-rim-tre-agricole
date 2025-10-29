/**
 * Utility functions for handling files
 */

/**
 * Determines the file type based on the file extension
 * @param url The file URL or path
 * @returns The file type ('pdf', 'image', or 'other')
 */
export const getFileType = (url: string): 'pdf' | 'image' | 'other' => {
  if (!url) return 'other';
  
  const extension = url.split('.').pop()?.toLowerCase();
  
  if (extension === 'pdf') {
    return 'pdf';
  } else if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
    return 'image';
  } else {
    return 'other';
  }
};

/**
 * Extracts the file name from a URL or path
 * @param url The file URL or path
 * @returns The file name
 */
export const getFileName = (url: string): string => {
  if (!url) return '';
  
  // Extract the file name from the URL
  const parts = url.split('/');
  const fileName = parts[parts.length - 1];
  
  // Remove any query parameters
  return fileName.split('?')[0];
};

/**
 * Formats the file size in a human-readable format
 * @param bytes The file size in bytes
 * @returns The formatted file size (e.g., "1.5 MB")
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Checks if a file is a valid PDF
 * @param file The file to check
 * @returns True if the file is a valid PDF, false otherwise
 */
export const isValidPdf = (file: File): boolean => {
  return file.type === 'application/pdf';
};

/**
 * Checks if a file is a valid image
 * @param file The file to check
 * @returns True if the file is a valid image, false otherwise
 */
export const isValidImage = (file: File): boolean => {
  return file.type.startsWith('image/');
};

/**
 * Creates a URL for a file
 * @param file The file to create a URL for
 * @returns The URL for the file
 */
export const createFileUrl = (file: File): string => {
  return URL.createObjectURL(file);
};

/**
 * Revokes a URL created with createFileUrl
 * @param url The URL to revoke
 */
export const revokeFileUrl = (url: string): void => {
  URL.revokeObjectURL(url);
};

/**
 * Ensures a file URL is properly formatted for the server
 * @param url The file URL or path
 * @returns The formatted URL
 */
export const formatFileUrl = (url: string): string => {
  if (!url) return '';
  
  // If it's already an absolute URL, return it as is
  if (url.startsWith('http')) {
    return url;
  }
  
  // If it's a relative URL starting with a slash, prepend the origin
  if (url.startsWith('/')) {
    return `${window.location.origin}${url}`;
  }
  
  // Otherwise, assume it's a relative URL without a leading slash
  return `${window.location.origin}/${url}`;
};

/**
 * Checks if a file exists by making a HEAD request
 * @param url The file URL to check
 * @returns A promise that resolves to true if the file exists, false otherwise
 */
export const checkFileExists = async (url: string): Promise<boolean> => {
  try {
    const formattedUrl = formatFileUrl(url);
    const response = await fetch(formattedUrl, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    console.error('Error checking if file exists:', error);
    return false;
  }
};