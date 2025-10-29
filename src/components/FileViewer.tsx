import React, { useState, useEffect } from 'react';
import { FileText, Image, File, X, Download, Eye } from 'lucide-react';
import PDFViewer from './PDFViewer';

interface FileViewerProps {
  fileUrl: string;
  fileName?: string;
  showPreviewButton?: boolean;
  showDownloadButton?: boolean;
  className?: string;
  iconSize?: number;
}

const FileViewer: React.FC<FileViewerProps> = ({
  fileUrl,
  fileName,
  showPreviewButton = true,
  showDownloadButton = true,
  className = '',
  iconSize = 16
}) => {
  const [fileType, setFileType] = useState<'pdf' | 'image' | 'other'>('other');
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [fileExists, setFileExists] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Ensure the file URL is properly formatted for the server
  const formattedFileUrl = fileUrl.startsWith('http') 
    ? fileUrl 
    : fileUrl.startsWith('/') 
      ? `${window.location.origin}${fileUrl}`
      : `${window.location.origin}/${fileUrl}`;

  useEffect(() => {
    // Determine file type based on URL extension
    if (fileUrl) {
      setIsLoading(true);
      const extension = fileUrl.split('.').pop()?.toLowerCase();
      if (extension === 'pdf') {
        setFileType('pdf');
      } else if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
        setFileType('image');
      } else {
        setFileType('other');
      }
      
      // Check if file exists
      const checkFileExists = async () => {
        try {
          const response = await fetch(formattedFileUrl, { method: 'HEAD' });
          setFileExists(response.ok);
        } catch (error) {
          console.error('Error checking file existence:', error);
          setFileExists(false);
        } finally {
          setIsLoading(false);
        }
      };
      
      checkFileExists();
    }
  }, [fileUrl, formattedFileUrl]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = formattedFileUrl;
    link.download = fileName || fileUrl.split('/').pop() || 'file';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreview = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event bubbling
    
    if (fileType === 'pdf') {
      setShowPdfViewer(true);
    } else if (fileType === 'image') {
      setShowImageViewer(true);
    } else {
      // For other file types, just download
      handleDownload();
    }
  };

  const getFileIcon = () => {
    switch (fileType) {
      case 'pdf':
        return <FileText size={iconSize} className="text-red-500" />;
      case 'image':
        return <Image size={iconSize} className="text-blue-500" />;
      default:
        return <File size={iconSize} className="text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"></div>
        <span className="text-sm">جاري التحقق من الملف...</span>
      </div>
    );
  }

  if (!fileExists) {
    return (
      <div className={`flex items-center gap-2 ${className} text-red-500`}>
        <File size={iconSize} className="text-red-500" />
        <span className="text-sm">الملف غير متوفر</span>
      </div>
    );
  }

  return (
    <>
      <div className={`flex items-center gap-2 ${className}`}>
        {getFileIcon()}
        <span className="text-sm truncate max-w-[200px]">
          {fileName || fileUrl.split('/').pop() || 'ملف'}
        </span>
        <div className="flex items-center gap-1">
          {showPreviewButton && (fileType === 'pdf' || fileType === 'image') && (
            <button
              onClick={handlePreview}
              className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
              title="عرض الملف"
            >
              <Eye size={iconSize} />
            </button>
          )}
          {showDownloadButton && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDownload();
              }}
              className="p-1 text-green-600 hover:text-green-800 transition-colors"
              title="تنزيل الملف"
            >
              <Download size={iconSize} />
            </button>
          )}
        </div>
      </div>

      {/* PDF Viewer Modal */}
      {showPdfViewer && (
        <PDFViewer
          fileUrl={fileUrl}
          onClose={() => setShowPdfViewer(false)}
          title={fileName || 'عرض المستند'}
        />
      )}

      {/* Image Viewer Modal */}
      {showImageViewer && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-gray-100 p-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">{fileName || 'عرض الصورة'}</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownload}
                  className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors"
                  title="تنزيل الصورة"
                >
                  <Download size={20} />
                </button>
                <button
                  onClick={() => setShowImageViewer(false)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-gray-200 rounded-full transition-colors"
                  title="إغلاق"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-4 bg-gray-200 flex items-center justify-center">
              <img
                src={formattedFileUrl}
                alt={fileName || 'صورة'}
                className="max-w-full max-h-[70vh] object-contain"
                onError={() => setFileExists(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FileViewer;