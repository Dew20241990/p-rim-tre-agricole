import React, { useState } from 'react';
import { Download, Map, Copy, Check, AlertTriangle, ExternalLink, FileText } from 'lucide-react';

interface KMLConverterProps {
  areaName?: string;
  description?: string;
  kmlUrl?: string;
}

const KMLConverter: React.FC<KMLConverterProps> = ({ 
  areaName = 'المحيط الفلاحي', 
  description = 'وصف المحيط الفلاحي',
  kmlUrl
}) => {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const downloadKML = async () => {
    try {
      // Create a link to download the KML file
      const link = document.createElement('a');
      link.href = kmlUrl || '/dtn.kml';
      link.download = `${areaName.replace(/\s+/g, '_')}.kml`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error downloading KML file:', err);
      setError('فشل في تنزيل ملف KML');
    }
  };

  const openInGoogleEarth = () => {
    try {
      // Open Google Earth Web with search for the area name
      window.open(`https://earth.google.com/web/search/${encodeURIComponent(areaName)}`, '_blank');
    } catch (err) {
      console.error('Error opening Google Earth:', err);
      setError('فشل في فتح Google Earth');
    }
  };

  const copyKML = async () => {
    try {
      if (!kmlUrl) {
        // Use default KML if no specific URL provided
        const response = await fetch('/dtn.kml');
        const kmlContent = await response.text();
        await navigator.clipboard.writeText(kmlContent);
      } else {
        // Fetch the KML file content from the provided URL
        const response = await fetch(kmlUrl);
        const kmlContent = await response.text();
        await navigator.clipboard.writeText(kmlContent);
      }
      
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy KML content:', err);
      setError('فشل في نسخ محتوى KML');
    }
  };

  return (
    <div className="bg-white rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-md font-medium text-gray-800 flex items-center gap-2">
          <Map size={18} className="text-primary-600" />
          تحويل إلى Google Earth (KML)
        </h3>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
          <AlertTriangle size={18} />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="space-y-4">
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-medium text-gray-700">معلومات المحيط</h4>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <div>
              <p className="text-xs text-gray-500">اسم المحيط</p>
              <p className="text-sm font-medium">{areaName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">الوصف</p>
              <p className="text-sm font-medium">{description}</p>
            </div>
            {kmlUrl && (
              <div>
                <p className="text-xs text-gray-500">ملف KML</p>
                <a 
                  href={kmlUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-primary-600 hover:text-primary-800 flex items-center gap-1"
                >
                  <FileText size={14} />
                  <span>عرض ملف KML</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={openInGoogleEarth}
            className="flex-1 flex items-center justify-center gap-2 bg-secondary-600 text-white px-3 py-2 rounded-md hover:bg-secondary-700 transition-colors text-sm shadow-sm"
            title="فتح في Google Earth"
          >
            <ExternalLink size={16} />
            <span>فتح في Google Earth</span>
          </button>
          
          <button
            onClick={downloadKML}
            className="flex-1 flex items-center justify-center gap-2 bg-primary-600 text-white px-3 py-2 rounded-md hover:bg-primary-700 transition-colors text-sm shadow-sm"
            title="تنزيل KML"
          >
            <Download size={16} />
            <span>تنزيل KML</span>
          </button>
          
          <button
            onClick={copyKML}
            className="flex-1 flex items-center justify-center gap-2 bg-gray-600 text-white px-3 py-2 rounded-md hover:bg-gray-700 transition-colors text-sm shadow-sm"
            title="نسخ KML"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? 'تم النسخ' : 'نسخ KML'}</span>
          </button>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-1 text-gray-700 mb-2">
            <FileText size={14} />
            <h4 className="text-sm font-medium">معلومات عن ملفات KML</h4>
          </div>
          <p className="text-xs text-gray-600">
            ملفات KML هي ملفات تستخدم لعرض المعلومات الجغرافية في برامج مثل Google Earth. 
            يمكنك تنزيل ملف KML وفتحه في Google Earth لعرض المحيطات الفلاحية بشكل ثلاثي الأبعاد.
          </p>
        </div>
      </div>
    </div>
  );
};

export default KMLConverter;