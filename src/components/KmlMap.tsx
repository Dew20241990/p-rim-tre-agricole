import React, { useEffect, useState } from "react";
import { Map, Download, FileText, ExternalLink, AlertTriangle } from 'lucide-react';

interface KmlMapProps {
  areaName?: string;
  description?: string;
  kmlUrl?: string;
}

const KmlMap: React.FC<KmlMapProps> = ({ 
  areaName = 'المحيط الفلاحي', 
  description = 'وصف المحيط الفلاحي',
  kmlUrl
}) => {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadLeaflet = async () => {
      try {
        // Dynamically import Leaflet and related libraries
        const L = await import('leaflet');
        const omnivore = await import('@mapbox/leaflet-omnivore');
        
        // Import Leaflet CSS
        import('leaflet/dist/leaflet.css');
        
        const mapContainer = document.getElementById("leaflet-map");
        if (!mapContainer) return;

        // Clean up if Leaflet already mounted a map
        if ((mapContainer as any)._leaflet_id) {
          (mapContainer as any)._leaflet_id = null;
        }

        // Create map centered on Algeria
        const map = L.map("leaflet-map").setView([34.7, 3.4], 7);

        // Add OpenStreetMap tile layer
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        // Load KML file - either from provided URL or default
        const kmlSource = kmlUrl || '/dtn.kml';
        
        omnivore.kml(kmlSource)
          .on("ready", function() {
            map.fitBounds(this.getBounds());
            setMapLoaded(true);
          })
          .on("error", function(e: any) {
            console.error("Failed to load KML:", e);
            setError("فشل في تحميل ملف KML");
          })
          .addTo(map);

      } catch (err) {
        console.error("Error loading map:", err);
        setError("حدث خطأ أثناء تحميل الخريطة");
      }
    };

    loadLeaflet();

    // Cleanup function
    return () => {
      const mapContainer = document.getElementById("leaflet-map");
      if (mapContainer && (mapContainer as any)._leaflet_id) {
        (mapContainer as any)._leaflet_id = null;
      }
    };
  }, [kmlUrl]);

  const openInGoogleEarth = () => {
    // Open the KML file in Google Earth Web
    if (kmlUrl) {
      window.open(`https://earth.google.com/web/search/${encodeURIComponent(areaName)}`, '_blank');
    } else {
      window.open(`https://earth.google.com/web/`, '_blank');
    }
  };

  const downloadKML = () => {
    // Create a link to download the KML file
    const link = document.createElement('a');
    link.href = kmlUrl || '/dtn.kml';
    link.download = `${areaName.replace(/\s+/g, '_')}.kml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-primary-50 to-primary-100 border-b border-primary-100 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Map size={20} className="text-primary-600" />
          <h3 className="text-lg font-medium text-gray-800">{areaName}</h3>
        </div>
        <div className="flex gap-2">
          <button
            onClick={downloadKML}
            className="flex items-center gap-1 text-sm bg-primary-600 text-white px-3 py-1.5 rounded-md hover:bg-primary-700 transition-colors"
            title="تنزيل ملف KML"
          >
            <Download size={16} />
            <span>تنزيل KML</span>
          </button>
          <button
            onClick={openInGoogleEarth}
            className="flex items-center gap-1 text-sm bg-secondary-600 text-white px-3 py-1.5 rounded-md hover:bg-secondary-700 transition-colors"
            title="فتح في Google Earth"
          >
            <ExternalLink size={16} />
            <span>Google Earth</span>
          </button>
        </div>
      </div>
      
      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-center flex items-center justify-center gap-2">
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}
      
      <div id="leaflet-map" style={{ height: "500px", width: "100%" }}></div>
      
      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <p className="text-sm text-gray-600">{description}</p>
        <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
          <FileText size={14} />
          <span>يمكنك تنزيل ملف KML وفتحه في Google Earth للحصول على عرض ثلاثي الأبعاد</span>
        </div>
      </div>
    </div>
  );
};

export default KmlMap;