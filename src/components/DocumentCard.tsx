import React from 'react';
import { FileText, Calendar, User, MapPin, FileCheck, Download } from 'lucide-react';
import FileViewer from './FileViewer';

interface DocumentCardProps {
  title: string;
  date: string;
  documentNumber: string;
  beneficiaryName?: string;
  area?: string;
  status?: string;
  fileUrl?: string;
  fileName?: string;
  onClick?: () => void;
}

const DocumentCard: React.FC<DocumentCardProps> = ({
  title,
  date,
  documentNumber,
  beneficiaryName,
  area,
  status,
  fileUrl,
  fileName,
  onClick
}) => {
  const getStatusClass = (status?: string) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    
    switch (status) {
      case 'مقبول':
      case 'مكتمل':
      case 'نشط':
      case 'موجب':
      case 'مشهر':
        return 'bg-green-100 text-green-800';
      case 'معلق':
      case 'قيد المعالجة':
      case 'قيد الاشهار':
        return 'bg-yellow-100 text-yellow-800';
      case 'مرفوض':
      case 'ملغى':
      case 'سالب':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div 
      className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden"
      onClick={onClick}
    >
      <div className="p-4">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-medium text-gray-800 line-clamp-2">{title}</h3>
          {status && (
            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(status)}`}>
              {status}
            </span>
          )}
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center text-gray-600">
            <Calendar size={16} className="ml-2 text-primary-500" />
            <span>{date}</span>
          </div>
          
          <div className="flex items-center text-gray-600">
            <FileText size={16} className="ml-2 text-primary-500" />
            <span>{documentNumber}</span>
          </div>
          
          {beneficiaryName && (
            <div className="flex items-center text-gray-600">
              <User size={16} className="ml-2 text-primary-500" />
              <span>{beneficiaryName}</span>
            </div>
          )}
          
          {area && (
            <div className="flex items-center text-gray-600">
              <MapPin size={16} className="ml-2 text-primary-500" />
              <span>{area}</span>
            </div>
          )}
        </div>
      </div>
      
      {fileUrl && (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
          <FileViewer 
            fileUrl={fileUrl} 
            fileName={fileName || 'مستند'} 
            iconSize={18}
          />
        </div>
      )}
    </div>
  );
};

export default DocumentCard;