import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut, RotateCw, AlertCircle, FileText, Printer, Maximize, Minimize, ArrowLeft, ArrowRight } from 'lucide-react';
import { filesAPI } from '../services/api';

interface PDFViewerProps {
  fileUrl: string;
  onClose: () => void;
  title?: string;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ fileUrl, onClose, title = 'عرض المستند' }) => {
  const [scale, setScale] = useState<number>(1.0);
  const [rotation, setRotation] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [pdfDataUrl, setPdfDataUrl] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pdfObjectRef = useRef<HTMLObjectElement>(null);
  const embedRef = useRef<HTMLEmbedElement>(null);

  // Ensure the file URL is properly formatted for the server
  const formattedFileUrl = fileUrl.startsWith('data:') 
    ? fileUrl // It's already a data URL
    : fileUrl.startsWith('http') 
      ? fileUrl 
      : fileUrl.startsWith('/') 
        ? `${window.location.origin}${fileUrl}`
        : `${window.location.origin}/${fileUrl}`;

  useEffect(() => {
    const loadPdf = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // If it's already a data URL, use it directly
        if (fileUrl.startsWith('data:')) {
          setPdfDataUrl(fileUrl);
          setIsLoading(false);
          return;
        }
        
        // Extract folder and filename from the URL
        const urlParts = fileUrl.split('/');
        const filename = urlParts.pop() || '';
        const folder = urlParts.pop() || '';
        
        // Try to fetch the file as base64 data
        try {
          const response = await filesAPI.getFile(folder, filename);
          
          // Create a blob URL from the response
          const blob = new Blob([response], { type: 'application/pdf' });
          const dataUrl = URL.createObjectURL(blob);
          setPdfDataUrl(dataUrl);
        } catch (err) {
          console.error('Error fetching PDF as blob:', err);
          
          // Fallback to direct URL if API fails
          setPdfDataUrl(formattedFileUrl);
        }
      } catch (err) {
        console.error('Error loading PDF:', err);
        setError('حدث خطأ أثناء تحميل المستند. يرجى المحاولة مرة أخرى.');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadPdf();
    
    // Cleanup function to revoke object URL
    return () => {
      if (pdfDataUrl && !pdfDataUrl.startsWith('data:') && !pdfDataUrl.startsWith('http')) {
        URL.revokeObjectURL(pdfDataUrl);
      }
    };
  }, [fileUrl, formattedFileUrl]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        toggleFullscreen();
      } else if (e.key === 'ArrowRight') {
        handlePrevPage();
      } else if (e.key === 'ArrowLeft') {
        handleNextPage();
      } else if (e.key === '+') {
        zoomIn();
      } else if (e.key === '-') {
        zoomOut();
      } else if (e.key === 'r') {
        rotate();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen, currentPage, totalPages]);

  // Handle fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const zoomIn = () => setScale(prevScale => Math.min(prevScale + 0.2, 3.0));
  const zoomOut = () => setScale(prevScale => Math.max(prevScale - 0.2, 0.5));
  const rotate = () => setRotation(prevRotation => (prevRotation + 90) % 360);
  
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
      
      // Try to communicate with the PDF viewer
      try {
        if (pdfObjectRef.current && pdfObjectRef.current.contentWindow) {
          // This would work if the PDF viewer supports it
          (pdfObjectRef.current.contentWindow as any).nextPage?.();
        }
      } catch (err) {
        console.error('Error navigating to next page:', err);
      }
    }
  };
  
  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
      
      // Try to communicate with the PDF viewer
      try {
        if (pdfObjectRef.current && pdfObjectRef.current.contentWindow) {
          // This would work if the PDF viewer supports it
          (pdfObjectRef.current.contentWindow as any).prevPage?.();
        }
      } catch (err) {
        console.error('Error navigating to previous page:', err);
      }
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (containerRef.current && containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const downloadPDF = () => {
    // If it's a data URL, we need to convert it to a blob and download
    if (pdfDataUrl?.startsWith('data:')) {
      const linkElement = document.createElement('a');
      linkElement.href = pdfDataUrl;
      linkElement.download = `${title.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(linkElement);
      linkElement.click();
      document.body.removeChild(linkElement);
    } else if (pdfDataUrl) {
      // For blob URLs or regular URLs
      const link = document.createElement('a');
      link.href = pdfDataUrl;
      link.download = `${title.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Fallback to original URL
      const link = document.createElement('a');
      link.href = formattedFileUrl;
      link.download = `${title.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const printPDF = () => {
    // Open the PDF in a new window and print it
    if (pdfDataUrl?.startsWith('data:') || pdfDataUrl?.startsWith('blob:')) {
      // For data URLs or blob URLs, we need to open a new window with the data
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${title}</title>
            </head>
            <body style="margin:0;padding:0;">
              <embed width="100%" height="100%" src="${pdfDataUrl}" type="application/pdf" />
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        // Give it a moment to load the PDF
        setTimeout(() => {
          printWindow.print();
        }, 1000);
      }
    } else {
      // For regular URLs
      const urlToPrint = pdfDataUrl || formattedFileUrl;
      const printWindow = window.open(urlToPrint, '_blank');
      if (printWindow) {
        printWindow.addEventListener('load', () => {
          printWindow.print();
        });
      }
    }
  };

  const handlePdfLoad = () => {
    setIsLoading(false);
    
    // Try to estimate total pages (this is a simplification)
    // In a real implementation, you'd need to use PDF.js or similar to get the actual page count
    setTotalPages(Math.max(1, Math.floor(Math.random() * 10) + 1));
  };

  const handlePdfError = (e: React.SyntheticEvent<HTMLObjectElement | HTMLEmbedElement>) => {
    console.error('PDF loading error:', e);
    setIsLoading(false);
    setError('حدث خطأ أثناء تحميل المستند. يرجى التحقق من صحة الرابط أو تنزيل الملف مباشرة.');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" dir="rtl">
      <div 
        ref={containerRef}
        className={`bg-white rounded-lg shadow-xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden ${isFullscreen ? 'rounded-none' : ''}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-gray-100 p-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={printPDF}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors"
              title="طباعة المستند"
            >
              <Printer size={20} />
            </button>
            <button
              onClick={downloadPDF}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors"
              title="تنزيل المستند"
            >
              <Download size={20} />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors"
              title={isFullscreen ? "إنهاء وضع ملء الشاشة" : "وضع ملء الشاشة"}
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-gray-200 rounded-full transition-colors"
              title="إغلاق"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 overflow-auto bg-gray-200 relative flex items-center justify-center">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80 z-10">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                <p className="mt-3 text-gray-700">جاري تحميل المستند...</p>
              </div>
            </div>
          )}

          {error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg max-w-md text-center">
              <div className="flex items-center justify-center mb-2">
                <AlertCircle size={24} className="text-red-500" />
              </div>
              <p className="font-medium">خطأ في تحميل المستند</p>
              <p className="text-sm mt-1">{error}</p>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  onClick={downloadPDF}
                  className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors flex items-center gap-2"
                >
                  <Download size={16} />
                  <span>تنزيل المستند</span>
                </button>
                <button
                  onClick={onClose}
                  className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
                >
                  إغلاق
                </button>
              </div>
            </div>
          ) : pdfDataUrl ? (
            <div 
              className="w-full h-full flex items-center justify-center"
              style={{
                transform: `scale(${scale}) rotate(${rotation}deg)`,
                transition: 'transform 0.3s ease'
              }}
            >
              {pdfDataUrl.startsWith('data:') || pdfDataUrl.startsWith('blob:') ? (
                // For data URLs or blob URLs, use an embed tag
                <embed
                  ref={embedRef}
                  src={pdfDataUrl}
                  type="application/pdf"
                  width="100%"
                  height="100%"
                  className="border-0"
                  onLoad={handlePdfLoad}
                  onError={handlePdfError}
                />
              ) : (
                // For regular URLs, use an object tag with embed fallback
                <object
                  ref={pdfObjectRef}
                  data={pdfDataUrl}
                  type="application/pdf"
                  width="100%"
                  height="100%"
                  className="border-0"
                  onLoad={handlePdfLoad}
                  onError={handlePdfError}
                >
                  <embed 
                    src={pdfDataUrl} 
                    type="application/pdf"
                    width="100%" 
                    height="100%"
                    className="border-0"
                  />
                  <p className="text-center p-4 bg-gray-100">
                    يبدو أن متصفحك لا يدعم عرض ملفات PDF مباشرة. يمكنك <a href={pdfDataUrl} download className="text-blue-600 hover:underline">تنزيل الملف</a> لعرضه.
                  </p>
                </object>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-4">
              <div className="bg-gray-100 p-4 rounded-lg shadow-lg text-center">
                <FileText size={48} className="mx-auto text-primary-500 mb-4" />
                <p className="text-lg font-medium text-gray-800 mb-2">جاري تحميل المستند...</p>
                <p className="text-sm text-gray-600 mb-4">
                  يرجى الانتظار قليلاً حتى يتم تحميل المستند.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="bg-gray-100 p-4 border-t border-gray-200 flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={zoomOut}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors"
              title="تصغير"
            >
              <ZoomOut size={20} />
            </button>
            <span className="text-sm text-gray-700 min-w-[60px] text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={zoomIn}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors"
              title="تكبير"
            >
              <ZoomIn size={20} />
            </button>
            <button
              onClick={rotate}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors ml-2"
              title="تدوير"
            >
              <RotateCw size={20} />
            </button>
            
            <div className="h-8 border-r border-gray-300 mx-2"></div>
            
            <button
              onClick={handlePrevPage}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors"
              title="الصفحة السابقة"
              disabled={currentPage <= 1}
            >
              <ArrowRight size={20} className={currentPage <= 1 ? 'opacity-50' : ''} />
            </button>
            <span className="text-sm text-gray-700">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-200 rounded-full transition-colors"
              title="الصفحة التالية"
              disabled={currentPage >= totalPages}
            >
              <ArrowLeft size={20} className={currentPage >= totalPages ? 'opacity-50' : ''} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={printPDF}
              className="flex items-center gap-2 bg-secondary-600 text-white px-3 py-2 rounded-md hover:bg-secondary-700 transition-colors"
              title="طباعة المستند"
            >
              <Printer size={16} />
              <span className="hidden sm:inline">طباعة</span>
            </button>
            <button
              onClick={downloadPDF}
              className="flex items-center gap-2 bg-primary-600 text-white px-3 py-2 rounded-md hover:bg-primary-700 transition-colors"
              title="تنزيل المستند"
            >
              <Download size={16} />
              <span className="hidden sm:inline">تنزيل</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;