// Get URL for media file based on type (preview or download)
export function getMediaUrl(url, type = 'preview') {
  if (!url) return '';

  // Clean up the URL
  const cleanUrl = url.trim();
  
  // For Google Drive URLs
  const driveMatch = cleanUrl.match(/\/d\/([^/]+)/);
  if (driveMatch) {
    const fileId = driveMatch[1];
    return type === 'preview' 
      ? `https://drive.google.com/file/d/${fileId}/preview`
      : `https://drive.google.com/uc?export=download&id=${fileId}`;
  }

  // For Sefaria URLs
  if (cleanUrl.includes('sefaria.org')) {
    return cleanUrl;
  }

  // For media files
  if (cleanUrl.match(/\.(mp3|opus|ogg|wav)$/i)) {
    return cleanUrl;
  }

  // Return direct URL for other URLs
  return cleanUrl;
}