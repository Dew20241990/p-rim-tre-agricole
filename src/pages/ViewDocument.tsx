import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, FileText, User, MapPin, Check, X, AlertCircle, Clock } from 'lucide-react';
import PDFViewer from '../components/PDFViewer';
import FileViewer from '../components/FileViewer';
import { formatFileUrl } from '../utils/fileUtils';

interface DocumentDetails {
  id: string;
  title: string;
  number: string;
  date: string;
  type: string;
  subject: string;
  status: string;
  filePath?: string;
  beneficiary?: {
    id: string;
    name: string;
    nationalId: string;
  };
  area?: {
    id: string;
    name: string;
    type: string;
  };
  notes?: string;
  createdAt: string;
}

const ViewDocument: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [document, setDocument] = useState<DocumentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPdfViewer, setShowPdfViewer] = useState(false);

  useEffect(() => {
    // In a real app, fetch document details from API
    // For demo purposes, we'll use mock data
    const fetchDocument = async () => {
      try {
        setLoading(true);
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock document data
        const mockDocument: DocumentDetails = {
          id: id || '1',
          title: 'قرار منح امتياز فلاحي',
          number: '2023/001',
          date: '2023-05-15',
          type: 'امتياز فلاحي',
          subject: 'منح امتياز فلاحي للمستفيد أحمد محمد في محيط الواحات',
          status: 'ساري',
          filePath: '/dtn.kml', // Using a file that exists in the public folder for testing
          beneficiary: {
            id: '301',
            name: 'أحمد محمد',
            nationalId: '12345678901'
          },
          area: {
            id: '101',
            name: 'محيط الواحات',
            type: 'امتياز'
          },
          notes: 'تم إصدار القرار بناءً على محضر اجتماع اللجنة بتاريخ 2023-04-30',
          createdAt: '2023-05-16T10:30:00'
        };
        
        setDocument(mockDocument);
      } catch (err) {
        console.error('Error fetching document:', err);
        setError('حدث خطأ أثناء جلب بيانات المستند');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDocument();
  }, [id]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ساري':
      case 'مقبول':
      case 'مكتمل':
      case 'نشط':
        return <Check size={16} className="text-green-500" />;
      case 'معلق':
      case 'قيد المعالجة':
        return <Clock size={16} className="text-yellow-500" />;
      case 'ملغى':
      case 'مرفوض':
        return <X size={16} className="text-red-500" />;
      default:
        return <AlertCircle size={16} className="text-gray-500" />;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'ساري':
      case 'مقبول':
      case 'مكتمل':
      case 'نشط':
        return 'bg-green-100 text-green-800';
      case 'معلق':
      case 'قيد المعالجة':
        return 'bg-yellow-100 text-yellow-800';
      case 'ملغى':
      case 'مرفوض':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        <p className="font-medium">خطأ</p>
        <p className="text-sm">{error || 'لم يتم العثور على المستند'}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-3 flex items-center gap-2 text-sm text-red-700 hover:text-red-900"
        >
          <ArrowRight size={16} />
          <span>العودة</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
          >
            <ArrowRight size={20} />
            <span>العودة</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-800 mt-2">{document.title}</h1>
        </div>
        <span className={`px-3 py-1 inline-flex items-center gap-1 text-sm font-semibold rounded-full ${getStatusClass(document.status)}`}>
          {getStatusIcon(document.status)}
          <span>{document.status}</span>
        </span>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-primary-50 to-primary-100 border-b border-primary-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">رقم المستند</p>
              <p className="font-medium flex items-center gap-2">
                <FileText size={16} className="text-primary-500" />
                {document.number}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">تاريخ المستند</p>
              <p className="font-medium flex items-center gap-2">
                <Calendar size={16} className="text-primary-500" />
                {document.date}
              </p>
            </div>
            {document.beneficiary && (
              <div>
                <p className="text-sm text-gray-500">المستفيد</p>
                <p className="font-medium flex items-center gap-2">
                  <User size={16} className="text-primary-500" />
                  {document.beneficiary.name}
                </p>
              </div>
            )}
            {document.area && (
              <div>
                <p className="text-sm text-gray-500">المحيط</p>
                <p className="font-medium flex items-center gap-2">
                  <MapPin size={16} className="text-primary-500" />
                  {document.area.name} ({document.area.type})
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-2">موضوع المستند</h2>
            <p className="text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-100">
              {document.subject}
            </p>
          </div>

          {document.notes && (
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">ملاحظات</h2>
              <p className="text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-100">
                {document.notes}
              </p>
            </div>
          )}

          {document.filePath && (
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">الملف المرفق</h2>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <FileViewer 
                  fileUrl={document.filePath}
                  fileName={`${document.title} - ${document.number}`}
                  iconSize={20}
                  className="flex items-center justify-between"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PDF Viewer Modal */}
      {showPdfViewer && document.filePath && (
        <PDFViewer
          fileUrl={document.filePath}
          onClose={() => setShowPdfViewer(false)}
          title={`${document.title} - ${document.number}`}
        />
      )}
    </div>
  );
};

export default ViewDocument;