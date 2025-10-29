import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Calendar, FileText, Eye, AlertTriangle, Check, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { Beneficiary } from '../types';
import { beneficiariesAPI, secretariatAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';
import { TableColumn } from 'react-data-table-component';

interface DocumentVerification {
  id: string;
  decisionSubject: string;
  verificationDate: string;
  documents: {
    decision: boolean;
    resolutiveDecision: boolean;
    administrativeContract: boolean;
    landRegistry: boolean;
    resolutiveContract: boolean;
  };
  notes?: string;
  createdAt?: string;
  beneficiary: Beneficiary;
}

const Secretariat: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<DocumentVerification | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useState({
    decisionNumber: '',
    decisionDate: ''
  });
  const [beneficiaryData, setBeneficiaryData] = useState<Beneficiary | null>(null);
  const [newDocument, setNewDocument] = useState<{
    beneficiaryId?: string;
    decisionSubject: string;
    verificationDate: string;
    documents: {
      decision: boolean;
      resolutiveDecision: boolean;
      administrativeContract: boolean;
      landRegistry: boolean;
      resolutiveContract: boolean;
    };
    notes?: string;
  }>({
    decisionSubject: '',
    verificationDate: new Date().toISOString().split('T')[0],
    documents: {
      decision: false,
      resolutiveDecision: false,
      administrativeContract: false,
      landRegistry: false,
      resolutiveContract: false
    },
    notes: ''
  });
  const [documents, setDocuments] = useState<DocumentVerification[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    hasAllDocuments: ''
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load data on component mount
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        const response = await secretariatAPI.getDocuments();
        
        if (response.success) {
          setDocuments(response.data);
        } else {
          setError(response.message || 'فشل في جلب البيانات');
        }
      } catch (err) {
        console.error('Error fetching document verifications:', err);
        setError(err instanceof Error ? err.message : 'حدث خطأ أثناء جلب البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  const searchBeneficiary = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!searchParams.decisionNumber || !searchParams.decisionDate) {
        setError('يرجى إدخال رقم وتاريخ القرار');
        setLoading(false);
        return;
      }
      
      const response = await beneficiariesAPI.searchByDecision({
        decisionNumber: searchParams.decisionNumber,
        decisionDate: searchParams.decisionDate
      });
      
      if (response.success && response.data && response.data.length > 0) {
        // Use the first beneficiary if multiple are returned
        const beneficiary = response.data[0];
        
        // Check if the beneficiary already has a document verification
        const existingDocument = documents.find(doc => 
          doc.beneficiary.id === beneficiary.id
        );

        if (existingDocument) {
          setError('يوجد بالفعل تحقق من وثائق لهذا المستفيد.');
          setBeneficiaryData(null);
          return;
        }

        setBeneficiaryData(beneficiary);
        setNewDocument(prev => ({
          ...prev,
          beneficiaryId: beneficiary.id,
          decisionSubject: `التحقق من وثائق المستفيد ${beneficiary.firstName} ${beneficiary.lastName}`
        }));
      } else {
        setError('لم يتم العثور على المستفيد');
        setBeneficiaryData(null);
      }
    } catch (err) {
      console.error('Error searching beneficiary:', err);
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء البحث عن المستفيد');
      setBeneficiaryData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewDocument(prev => ({ ...prev, [name]: value }));
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setNewDocument(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [name]: checked
      }
    }));
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      fromDate: '',
      toDate: '',
      hasAllDocuments: ''
    });
    setSearchTerm('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      if (!beneficiaryData || !newDocument.beneficiaryId) {
        setError('يرجى اختيار مستفيد أولاً');
        setLoading(false);
        return;
      }
      
      // Validate required fields
      if (!newDocument.decisionSubject || !newDocument.verificationDate) {
        setError('يرجى ملء جميع الحقول المطلوبة');
        setLoading(false);
        return;
      }
      
      const response = await secretariatAPI.createDocument({
        beneficiaryId: newDocument.beneficiaryId,
        decisionSubject: newDocument.decisionSubject,
        verificationDate: newDocument.verificationDate,
        documents: newDocument.documents,
        notes: newDocument.notes
      });
      
      if (response.success) {
        // Add the new document to the state
        setDocuments(prev => [response.data, ...prev]);
        
        // Reset form and close modal
        setNewDocument({
          decisionSubject: '',
          verificationDate: new Date().toISOString().split('T')[0],
          documents: {
            decision: false,
            resolutiveDecision: false,
            administrativeContract: false,
            landRegistry: false,
            resolutiveContract: false
          },
          notes: ''
        });
        setBeneficiaryData(null);
        setShowAddForm(false);
      } else {
        setError(response.message || 'فشل في إنشاء تحقق من الوثائق');
      }
    } catch (err) {
      console.error('Error creating document verification:', err);
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء تحقق من الوثائق');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (document: DocumentVerification) => {
    setSelectedDocument(document);
    setShowViewModal(true);
  };

  const handleEdit = (document: DocumentVerification) => {
    setSelectedDocument(document);
    setNewDocument({
      beneficiaryId: document.beneficiary.id,
      decisionSubject: document.decisionSubject,
      verificationDate: document.verificationDate,
      documents: document.documents,
      notes: document.notes
    });
    setShowEditModal(true);
  };

  const handleDelete = (document: DocumentVerification) => {
    setSelectedDocument(document);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedDocument) return;
    
    try {
      setLoading(true);
      
      const response = await secretariatAPI.deleteDocument(selectedDocument.id);
      
      if (response.success) {
        // Remove the document from the state
        setDocuments(prev => prev.filter(doc => doc.id !== selectedDocument.id));
        
        // Close modal
        setShowDeleteModal(false);
        setSelectedDocument(null);
      } else {
        setError(response.message || 'فشل في حذف تحقق من الوثائق');
      }
    } catch (err) {
      console.error('Error deleting document verification:', err);
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء حذف تحقق من الوثائق');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDocument) return;
    
    try {
      setLoading(true);
      
      // Validate required fields
      if (!newDocument.decisionSubject || !newDocument.verificationDate) {
        setError('يرجى ملء جميع الحقول المطلوبة');
        setLoading(false);
        return;
      }
      
      const response = await secretariatAPI.updateDocument(selectedDocument.id, {
        decisionSubject: newDocument.decisionSubject,
        verificationDate: newDocument.verificationDate,
        documents: newDocument.documents,
        notes: newDocument.notes
      });
      
      if (response.success) {
        // Update the document in the state
        setDocuments(prev => 
          prev.map(doc => doc.id === selectedDocument.id ? response.data : doc)
        );
        
        // Close modal
        setShowEditModal(false);
        setSelectedDocument(null);
      } else {
        setError(response.message || 'فشل في تحديث تحقق من الوثائق');
      }
    } catch (err) {
      console.error('Error updating document verification:', err);
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء تحديث تحقق من الوثائق');
    } finally {
      setLoading(false);
    }
  };

  // Filter documents based on search term and filters
  const filteredDocuments = documents.filter(doc => {
    // Search term filter
    const matchesSearch = 
      doc.beneficiary.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.beneficiary.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.decisionSubject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.beneficiary.nationalId && doc.beneficiary.nationalId.includes(searchTerm));
    
    // Date range filter
    let matchesDateRange = true;
    const verificationDate = new Date(doc.verificationDate);
    if (filters.fromDate) {
      matchesDateRange = matchesDateRange && verificationDate >= new Date(filters.fromDate);
    }
    if (filters.toDate) {
      matchesDateRange = matchesDateRange && verificationDate <= new Date(filters.toDate);
    }
    
    // Documents filter
    let matchesDocuments = true;
    if (filters.hasAllDocuments === 'yes') {
      matchesDocuments = Object.values(doc.documents).every(Boolean);
    } else if (filters.hasAllDocuments === 'no') {
      matchesDocuments = !Object.values(doc.documents).every(Boolean);
    }
    
    return matchesSearch && matchesDateRange && matchesDocuments;
  });

  // Define columns for DataTable
  const columns: TableColumn<DocumentVerification>[] = [
    {
      name: 'المستفيد',
      selector: row => `${row.beneficiary.firstName} ${row.beneficiary.lastName}`,
      sortable: true,
      cell: row => (
        <div>
          <div className="text-sm font-medium text-gray-900">
            {row.beneficiary.firstName} {row.beneficiary.lastName}
          </div>
          <div className="text-xs text-gray-500">
            {row.beneficiary.nationalId}
          </div>
        </div>
      ),
    },
    {
      name: 'المحيط',
      selector: row => row.beneficiary.areaName || '',
      sortable: true,
    },
    {
      name: 'موضوع القرار',
      selector: row => row.decisionSubject,
      sortable: true,
      wrap: true,
    },
    {
      name: 'تاريخ التحقق',
      selector: row => row.verificationDate,
      sortable: true,
    },
    {
      name: 'الوثائق المتوفرة',
      cell: row => (
        <div className="flex flex-wrap gap-1">
          {row.documents.decision && (
            <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
              القرار
            </span>
          )}
          {row.documents.resolutiveDecision && (
            <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
              قرار إزالة الشرط
            </span>
          )}
          {row.documents.administrativeContract && (
            <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
              العقد الإداري
            </span>
          )}
          {row.documents.landRegistry && (
            <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
              الدفتر العقاري
            </span>
          )}
          {row.documents.resolutiveContract && (
            <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
              عقد إزالة الشرط
            </span>
          )}
        </div>
      ),
    },
    {
      name: 'الإجراءات',
      cell: row => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleView(row)}
            className="text-blue-600 hover:text-blue-900"
            title="عرض التفاصيل"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleEdit(row)}
            className="text-yellow-600 hover:text-yellow-900"
            title="تعديل"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => handleDelete(row)}
            className="text-red-600 hover:text-red-900"
            title="حذف"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
      button: true,
      width: '120px',
    },
  ];

  // Filter component for DataTable
  const FilterComponent = (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">من تاريخ</label>
        <input
          type="date"
          name="fromDate"
          value={filters.fromDate}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ</label>
        <input
          type="date"
          name="toDate"
          value={filters.toDate}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">جميع الوثائق متوفرة</label>
        <select
          name="hasAllDocuments"
          value={filters.hasAllDocuments}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">الكل</option>
          <option value="yes">نعم</option>
          <option value="no">لا</option>
        </select>
      </div>
      
      <div className="md:col-span-3 flex justify-end">
        <button
          type="button"
          onClick={resetFilters}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          إعادة ضبط التصفية
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">الأمانة العامة</h1>
        <p className="text-gray-600">إدارة التحقق من الوثائق</p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div className="mb-4 md:mb-0">
          <h2 className="text-lg font-semibold text-gray-800">التحقق من الوثائق</h2>
          <p className="text-sm text-gray-600">إدارة عمليات التحقق من وثائق المستفيدين</p>
        </div>
        
        <button 
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={16} />
          <span>إضافة تحقق جديد</span>
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* DataTable Component */}
      <DataTable
        columns={columns}
        data={filteredDocuments}
        title="سجلات التحقق من الوثائق"
        loading={isLoading}
        pagination
        searchable
        searchPlaceholder="بحث عن تحقق من الوثائق..."
        searchField={["beneficiary.firstName", "beneficiary.lastName", "beneficiary.nationalId", "decisionSubject"]}
        filterComponent={FilterComponent}
        paginationPerPage={10}
        paginationRowsPerPageOptions={[10, 25, 50, 100]}
        onRowClicked={handleView}
      />

      {/* Add/Edit Form Modal */}
      {(showAddForm || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className={`flex items-center justify-between ${showEditModal ? 'bg-yellow-50' : 'bg-primary-50'} p-4 border-b ${showEditModal ? 'border-yellow-100' : 'border-primary-100'}`}>
              <h2 className="text-xl font-bold text-gray-800">
                {showEditModal ? 'تعديل التحقق من الوثائق' : 'إضافة تحقق من الوثائق جديد'}
              </h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setShowAddForm(false);
                  setShowEditModal(false);
                  setBeneficiaryData(null);
                  setError('');
                }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-content">
              <form onSubmit={showEditModal ? handleUpdate : handleSubmit} className="p-6">
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
                    <AlertTriangle size={18} />
                    <span className="text-sm">{error}</span>
                  </div>
                )}

                {/* Search for Beneficiary */}
                {!showEditModal && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">البحث عن المستفيد</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          رقم القرار <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={searchParams.decisionNumber}
                          onChange={(e) => setSearchParams(prev => ({ ...prev, decisionNumber: e.target.value }))}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          placeholder="أدخل رقم القرار"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          تاريخ القرار <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          value={searchParams.decisionDate}
                          onChange={(e) => setSearchParams(prev => ({ ...prev, decisionDate: e.target.value }))}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={searchBeneficiary}
                        disabled={!searchParams.decisionNumber || !searchParams.decisionDate || loading}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-secondary-600 rounded-md hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-500 disabled:opacity-50"
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>جاري البحث...</span>
                          </>
                        ) : (
                          <>
                            <Search size={16} />
                            <span>بحث</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Beneficiary Information */}
                {(beneficiaryData || showEditModal) && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات المستفيد</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                      <div>
                        <p className="text-sm text-gray-500">الاسم الكامل</p>
                        <p className="font-medium">
                          {showEditModal 
                            ? `${selectedDocument?.beneficiary.firstName} ${selectedDocument?.beneficiary.lastName}`
                            : `${beneficiaryData?.firstName} ${beneficiaryData?.lastName}`
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">رقم التعريف الوطني</p>
                        <p className="font-medium">
                          {showEditModal 
                            ? selectedDocument?.beneficiary.nationalId
                            : beneficiaryData?.nationalId
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">المحيط</p>
                        <p className="font-medium">
                          {showEditModal 
                            ? selectedDocument?.beneficiary.areaName || selectedDocument?.beneficiary.area?.name
                            : beneficiaryData?.areaName || beneficiaryData?.area?.name
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">رقم القطعة</p>
                        <p className="font-medium">
                          {showEditModal 
                            ? selectedDocument?.beneficiary.plotNumber
                            : beneficiaryData?.plotNumber
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Document Verification Information */}
                {(beneficiaryData || showEditModal) && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات التحقق من الوثائق</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          موضوع القرار <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="decisionSubject"
                          value={newDocument.decisionSubject}
                          onChange={handleInputChange}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          placeholder="أدخل موضوع القرار"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          تاريخ التحقق <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="verificationDate"
                          value={newDocument.verificationDate}
                          onChange={handleInputChange}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          required
                        />
                      </div>
                      
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          الوثائق المتوفرة
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                          <div className="flex items-center">
                            <input
                              id="decision"
                              name="decision"
                              type="checkbox"
                              checked={newDocument.documents.decision}
                              onChange={handleDocumentChange}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                            />
                            <label htmlFor="decision" className="mr-2 block text-sm text-gray-700">
                              القرار
                            </label>
                          </div>
                          <div className="flex items-center">
                            <input
                              id="resolutiveDecision"
                              name="resolutiveDecision"
                              type="checkbox"
                              checked={newDocument.documents.resolutiveDecision}
                              onChange={handleDocumentChange}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                            />
                            <label htmlFor="resolutiveDecision" className="mr-2 block text-sm text-gray-700">
                              قرار إزالة الشرط الفاسخ
                            </label>
                          </div>
                          <div className="flex items-center">
                            <input
                              id="administrativeContract"
                              name="administrativeContract"
                              type="checkbox"
                              checked={newDocument.documents.administrativeContract}
                              onChange={handleDocumentChange}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                            />
                            <label htmlFor="administrativeContract" className="mr-2 block text-sm text-gray-700">
                              العقد الإداري
                            </label>
                          </div>
                          <div className="flex items-center">
                            <input
                              id="landRegistry"
                              name="landRegistry"
                              type="checkbox"
                              checked={newDocument.documents.landRegistry}
                              onChange={handleDocumentChange}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                            />
                            <label htmlFor="landRegistry" className="mr-2 block text-sm text-gray-700">
                              الدفتر العقاري
                            </label>
                          </div>
                          <div className="flex items-center">
                            <input
                              id="resolutiveContract"
                              name="resolutiveContract"
                              type="checkbox"
                              checked={newDocument.documents.resolutiveContract}
                              onChange={handleDocumentChange}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                            />
                            <label htmlFor="resolutiveContract" className="mr-2 block text-sm text-gray-700">
                              عقد إزالة الشرط الفاسخ
                            </label>
                          </div>
                        </div>
                      </div>
                      
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          ملاحظات
                        </label>
                        <textarea
                          name="notes"
                          value={newDocument.notes || ''}
                          onChange={handleInputChange}
                          rows={3}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          placeholder="أدخل ملاحظات إضافية"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                    onClick={() => {
                      setShowAddForm(false);
                      setShowEditModal(false);
                      setBeneficiaryData(null);
                      setError('');
                    }}
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={loading || (!showEditModal && !beneficiaryData)}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      showEditModal
                        ? 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500'
                        : 'bg-primary-600 hover:bg-primary-700 focus:ring-primary-500'
                    } disabled:opacity-50`}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>جاري الحفظ...</span>
                      </>
                    ) : (
                      <>
                        {showEditModal ? (
                          <>
                            <Check size={16} />
                            <span>تحديث</span>
                          </>
                        ) : (
                          <>
                            <Plus size={16} />
                            <span>إضافة</span>
                          </>
                        )}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-blue-50 p-4 border-b border-blue-100">
              <h2 className="text-xl font-bold text-gray-800">تفاصيل التحقق من الوثائق</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowViewModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-content">
              <div className="p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات المستفيد</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-500">الاسم الكامل</p>
                      <p className="font-medium">
                        {selectedDocument.beneficiary.firstName} {selectedDocument.beneficiary.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">رقم التعريف الوطني</p>
                      <p className="font-medium">{selectedDocument.beneficiary.nationalId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">المحيط</p>
                      <p className="font-medium">{selectedDocument.beneficiary.areaName || selectedDocument.beneficiary.area?.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">رقم القطعة</p>
                      <p className="font-medium">{selectedDocument.beneficiary.plotNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">رقم القرار</p>
                      <p className="font-medium">{selectedDocument.beneficiary.decisionNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ القرار</p>
                      <p className="font-medium">{selectedDocument.beneficiary.decisionDate}</p>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات التحقق</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">موضوع القرار</p>
                      <p className="font-medium">{selectedDocument.decisionSubject}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ التحقق</p>
                      <p className="font-medium">{selectedDocument.verificationDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ الإنشاء</p>
                      <p className="font-medium">{selectedDocument.createdAt}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">الوثائق المتوفرة</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedDocument.documents.decision && (
                          <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
                            القرار
                          </span>
                        )}
                        {selectedDocument.documents.resolutiveDecision && (
                          <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
                            قرار إزالة الشرط الفاسخ
                          </span>
                        )}
                        {selectedDocument.documents.administrativeContract && (
                          <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
                            العقد الإداري
                          </span>
                        )}
                        {selectedDocument.documents.landRegistry && (
                          <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
                            الدفتر العقاري
                          </span>
                        )}
                        {selectedDocument.documents.resolutiveContract && (
                          <span className="px-2 py-1 bg-green-100 rounded-md text-xs text-green-800">
                            عقد إزالة الشرط الفاسخ
                          </span>
                        )}
                        {!Object.values(selectedDocument.documents).some(Boolean) && (
                          <span className="px-2 py-1 bg-red-100 rounded-md text-xs text-red-800">
                            لا توجد وثائق متوفرة
                          </span>
                        )}
                      </div>
                    </div>
                    {selectedDocument.notes && (
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-500">ملاحظات</p>
                        <p className="font-medium">{selectedDocument.notes}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                    onClick={() => setShowViewModal(false)}
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between bg-red-50 p-4 border-b border-red-100">
              <h2 className="text-xl font-bold text-gray-800">تأكيد الحذف</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowDeleteModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex items-center gap-3 text-red-600 mb-4">
                <AlertTriangle size={24} />
                <h3 className="text-lg font-semibold">هل أنت متأكد من حذف هذا السجل؟</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                سيتم حذف سجل التحقق من الوثائق للمستفيد{' '}
                <span className="font-semibold">
                  {selectedDocument.beneficiary.firstName} {selectedDocument.beneficiary.lastName}
                </span>
                . هذا الإجراء لا يمكن التراجع عنه.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  onClick={() => setShowDeleteModal(false)}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>جاري الحذف...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      <span>تأكيد الحذف</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Secretariat;