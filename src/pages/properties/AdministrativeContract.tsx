import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Calendar, FileText, Eye, AlertTriangle, Check, Upload, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { Beneficiary } from '../../types';
import { beneficiariesAPI, propertiesAPI } from '../../services/api';
import DataTable from '../../components/DataTable';
import { TableColumn } from 'react-data-table-component';

interface AdministrativeContractRecord {
  id: string;
  contractNumber: string;
  contractDate: string;
  registrationDate: string;
  volumeNumber: string;
  notes?: string;
  filePath?: string;
  createdAt?: string;
  beneficiary: Beneficiary;
}

const AdministrativeContract: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AdministrativeContractRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useState({
    decisionNumber: '',
    decisionDate: ''
  });
  const [beneficiaryData, setBeneficiaryData] = useState<Beneficiary | null>(null);
  const [newRecord, setNewRecord] = useState<{
    beneficiaryId?: string;
    contractNumber: string;
    contractDate: string;
    registrationDate: string;
    volumeNumber: string;
    notes?: string;
    file?: File;
  }>({
    contractNumber: '',
    contractDate: '',
    registrationDate: '',
    volumeNumber: '',
    notes: ''
  });
  const [records, setRecords] = useState<AdministrativeContractRecord[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    areaName: ''
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load data on component mount
  useEffect(() => {
    const fetchRecords = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        // Fetch data using the API service
        const response = await propertiesAPI.getLandRegistryRecords();
        
        if (response.success) {
          setRecords(response.data);
        } else {
          setError(response.message || 'فشل في جلب البيانات');
        }
      } catch (err) {
        console.error('Error fetching administrative contract records:', err);
        setError(err instanceof Error ? err.message : 'حدث خطأ أثناء جلب البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecords();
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
        
        // Check if the beneficiary already has an administrative contract
        const existingRecord = records.find(record => 
          record.beneficiary.id === beneficiary.id
        );

        if (existingRecord) {
          setError('يوجد بالفعل عقد إداري لهذا المستفيد.');
          setBeneficiaryData(null);
          return;
        }

        setBeneficiaryData(beneficiary);
        setNewRecord(prev => ({
          ...prev,
          beneficiaryId: beneficiary.id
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
    setNewRecord(prev => ({ ...prev, [name]: value }));
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      fromDate: '',
      toDate: '',
      areaName: ''
    });
    setSearchTerm('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewRecord(prev => ({ ...prev, file: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      if (!beneficiaryData || !newRecord.beneficiaryId) {
        setError('يرجى اختيار مستفيد أولاً');
        return;
      }
      
      // Create form data for file upload
      const formData = new FormData();
      formData.append('beneficiaryId', newRecord.beneficiaryId);
      formData.append('contractNumber', newRecord.contractNumber);
      formData.append('contractDate', newRecord.contractDate);
      formData.append('registrationDate', newRecord.registrationDate);
      formData.append('volumeNumber', newRecord.volumeNumber);
      
      if (newRecord.notes) {
        formData.append('notes', newRecord.notes);
      }
      
      if (newRecord.file) {
        formData.append('file', newRecord.file);
      }
      
      // Use the API service to create the record
      const response = await propertiesAPI.createLandRegistry(formData);
      
      if (response.success) {
        // Add the new record to the state
        setRecords(prev => [response.data, ...prev]);
        
        // Reset form and close modal
        setNewRecord({
          contractNumber: '',
          contractDate: '',
          registrationDate: '',
          volumeNumber: '',
          notes: ''
        });
        setBeneficiaryData(null);
        setShowAddForm(false);
      } else {
        setError(response.message || 'فشل في إنشاء سجل العقد الإداري');
      }
    } catch (err) {
      console.error('Error creating administrative contract record:', err);
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء سجل العقد الإداري');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (record: AdministrativeContractRecord) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  const handleEdit = (record: AdministrativeContractRecord) => {
    setSelectedRecord(record);
    setNewRecord({
      beneficiaryId: record.beneficiary.id,
      contractNumber: record.contractNumber,
      contractDate: record.contractDate,
      registrationDate: record.registrationDate,
      volumeNumber: record.volumeNumber,
      notes: record.notes
    });
    setShowEditModal(true);
  };

  const handleDelete = (record: AdministrativeContractRecord) => {
    setSelectedRecord(record);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedRecord) return;
    
    try {
      setLoading(true);
      
      // Use the API service to delete the record
      const response = await propertiesAPI.deleteLandRegistry(selectedRecord.id);
      
      if (response.success) {
        // Remove the record from the state
        setRecords(prev => prev.filter(record => record.id !== selectedRecord.id));
        
        // Close modal
        setShowDeleteModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || 'فشل في حذف سجل العقد الإداري');
      }
    } catch (err) {
      console.error('Error deleting administrative contract record:', err);
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء حذف سجل العقد الإداري');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    
    try {
      setLoading(true);
      
      // Create form data for file upload
      const formData = new FormData();
      formData.append('contractNumber', newRecord.contractNumber);
      formData.append('contractDate', newRecord.contractDate);
      formData.append('registrationDate', newRecord.registrationDate);
      formData.append('volumeNumber', newRecord.volumeNumber);
      
      if (newRecord.notes) {
        formData.append('notes', newRecord.notes);
      }
      
      if (newRecord.file) {
        formData.append('file', newRecord.file);
      }
      
      // Use the API service to update the record
      const response = await propertiesAPI.updateLandRegistry(selectedRecord.id, formData);
      
      if (response.success) {
        // Update the record in the state
        setRecords(prev => 
          prev.map(record => record.id === selectedRecord.id ? response.data : record)
        );
        
        // Close modal
        setShowEditModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || 'فشل في تحديث سجل العقد الإداري');
      }
    } catch (err) {
      console.error('Error updating administrative contract record:', err);
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء تحديث سجل العقد الإداري');
    } finally {
      setLoading(false);
    }
  };

  // Filter records based on search term and filters
  const filteredRecords = records.filter(record => {
    // Search term filter
    const matchesSearch = 
      record.beneficiary.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.beneficiary.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.contractNumber?.includes(searchTerm) ||
      (record.beneficiary.nationalId && record.beneficiary.nationalId.includes(searchTerm));
    
    // Date range filter
    let matchesDateRange = true;
    if (record.registrationDate) {
      const registrationDate = new Date(record.registrationDate);
      if (filters.fromDate) {
        matchesDateRange = matchesDateRange && registrationDate >= new Date(filters.fromDate);
      }
      if (filters.toDate) {
        matchesDateRange = matchesDateRange && registrationDate <= new Date(filters.toDate);
      }
    }
    
    // Area filter
    const matchesArea = !filters.areaName || 
      (record.beneficiary.areaName && 
       record.beneficiary.areaName.toLowerCase().includes(filters.areaName.toLowerCase()));
    
    return matchesSearch && matchesDateRange && matchesArea;
  });

  // Define columns for DataTable
  const columns: TableColumn<AdministrativeContractRecord>[] = [
    {
      name: 'المستفيد',
      selector: row => `${row.beneficiary.firstName || ''} ${row.beneficiary.lastName || ''}`,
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
      name: 'رقم العقد',
      selector: row => row.contractNumber || '',
      sortable: true,
    },
    {
      name: 'تاريخ العقد',
      selector: row => row.contractDate || '',
      sortable: true,
    },
    {
      name: 'تاريخ الحجم',
      selector: row => row.registrationDate || '',
      sortable: true,
    },
    {
      name: 'رقم الحجم',
      selector: row => row.volumeNumber || '',
      sortable: true,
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
        <label className="block text-sm font-medium text-gray-700 mb-1">من تاريخ التسجيل</label>
        <input
          type="date"
          name="fromDate"
          value={filters.fromDate}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ التسجيل</label>
        <input
          type="date"
          name="toDate"
          value={filters.toDate}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">المحيط</label>
        <input
          type="text"
          name="areaName"
          value={filters.areaName}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
          placeholder="اسم المحيط"
        />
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
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div className="mb-4 md:mb-0">
          <h2 className="text-lg font-semibold text-gray-800">العقد الإداري</h2>
          <p className="text-sm text-gray-600">إدارة العقود الإدارية</p>
        </div>
        
        <button 
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={16} />
          <span>إضافة عقد جديد</span>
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
        data={filteredRecords}
        title="سجلات العقود الإدارية"
        loading={isLoading}
        pagination
        searchable
        searchPlaceholder="بحث عن عقد إداري..."
        searchField={["beneficiary.firstName", "beneficiary.lastName", "beneficiary.nationalId", "contractNumber"]}
        filterComponent={FilterComponent}
        paginationPerPage={10}
        paginationRowsPerPageOptions={[10, 25, 50, 100]}
        onRowClicked={handleView}
      />

      {/* Add/Edit Form Modal */}
      {(showAddForm || showEditModal) && (
        <div className="modal-container">
          <div className="modal-wrapper">
            <div className={`modal-header ${showEditModal ? 'modal-header-yellow' : 'modal-header-primary'}`}>
              <h2 className="modal-title">
                {showEditModal ? 'تعديل العقد الإداري' : 'إضافة عقد إداري جديد'}
              </h2>
              <button 
                className="modal-close"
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
            
            <div className="modal-body">
              <form onSubmit={showEditModal ? handleUpdate : handleSubmit}>
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
                    <AlertTriangle size={18} />
                    <span className="text-sm">{error}</span>
                  </div>
                )}

                {/* Search for Beneficiary */}
                {!showEditModal && (
                  <div className="form-section">
                    <h3 className="form-section-title">البحث عن المستفيد</h3>
                    <div className="form-grid">
                      <div>
                        <label className="form-label">
                          رقم القرار
                        </label>
                        <input
                          type="text"
                          value={searchParams.decisionNumber}
                          onChange={(e) => setSearchParams(prev => ({ ...prev, decisionNumber: e.target.value }))}
                          className="form-input"
                          placeholder="أدخل رقم القرار"
                        />
                      </div>
                      
                      <div>
                        <label className="form-label">
                          تاريخ القرار
                        </label>
                        <input
                          type="date"
                          value={searchParams.decisionDate}
                          onChange={(e) => setSearchParams(prev => ({ ...prev, decisionDate: e.target.value }))}
                          className="form-input"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={searchBeneficiary}
                        disabled={!searchParams.decisionNumber || !searchParams.decisionDate || loading}
                        className="btn-secondary flex items-center gap-2"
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
                  <div className="form-section">
                    <h3 className="form-section-title">معلومات المستفيد</h3>
                    <div className="info-panel">
                      <div>
                        <p className="info-label">الاسم الكامل</p>
                        <p className="info-value">
                          {showEditModal 
                            ? `${selectedRecord?.beneficiary.firstName || ''} ${selectedRecord?.beneficiary.lastName || ''}`
                            : `${beneficiaryData?.firstName || ''} ${beneficiaryData?.lastName || ''}`
                          }
                        </p>
                      </div>
                      <div>
                        <p className="info-label">رقم التعريف الوطني</p>
                        <p className="info-value">
                          {showEditModal 
                            ? selectedRecord?.beneficiary.nationalId || ''
                            : beneficiaryData?.nationalId || ''
                          }
                        </p>
                      </div>
                      <div>
                        <p className="info-label">المحيط</p>
                        <p className="info-value">
                          {showEditModal 
                            ? selectedRecord?.beneficiary.areaName || selectedRecord?.beneficiary.area?.name || ''
                            : beneficiaryData?.areaName || beneficiaryData?.area?.name || ''
                          }
                        </p>
                      </div>
                      <div>
                        <p className="info-label">رقم القطعة</p>
                        <p className="info-value">
                          {showEditModal 
                            ? selectedRecord?.beneficiary.plotNumber || ''
                            : beneficiaryData?.plotNumber || ''
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contract Information */}
                {(beneficiaryData || showEditModal) && (
                  <div className="form-section">
                    <h3 className="form-section-title">معلومات العقد</h3>
                    <div className="form-grid">
                      <div>
                        <label className="form-label">
                          رقم العقد
                        </label>
                        <input
                          type="text"
                          name="contractNumber"
                          value={newRecord.contractNumber}
                          onChange={handleInputChange}
                          className="form-input"
                          placeholder="أدخل رقم العقد"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="form-label">
                          تاريخ العقد
                        </label>
                        <input
                          type="date"
                          name="contractDate"
                          value={newRecord.contractDate}
                          onChange={handleInputChange}
                          className="form-input"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="form-label">
                          تاريخ الحجم
                        </label>
                        <input
                          type="date"
                          name="registrationDate"
                          value={newRecord.registrationDate}
                          onChange={handleInputChange}
                          className="form-input"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="form-label">
                          رقم الحجم
                        </label>
                        <input
                          type="text"
                          name="volumeNumber"
                          value={newRecord.volumeNumber}
                          onChange={handleInputChange}
                          className="form-input"
                          placeholder="أدخل رقم الحجم"
                          required
                        />
                      </div>
                      
                      <div className="form-grid-full">
                        <label className="form-label">
                          ملاحظات
                        </label>
                        <textarea
                          name="notes"
                          value={newRecord.notes || ''}
                          onChange={handleInputChange}
                          rows={3}
                          className="form-input"
                          placeholder="أدخل ملاحظات إضافية"
                        />
                      </div>
                      
                      <div className="form-grid-full">
                        <label className="form-label">
                          نسخة من العقد
                        </label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                          <div className="space-y-1 text-center">
                            <Upload size={24} className="mx-auto text-gray-400" />
                            <div className="flex text-sm text-gray-600">
                              <label htmlFor="contract-file" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                                <span>اختر ملف</span>
                                <input
                                  id="contract-file"
                                  type="file"
                                  className="sr-only"
                                  onChange={handleFileChange}
                                  accept=".pdf,.jpg,.jpeg,.png"
                                />
                              </label>
                              <p className="pr-1">أو اسحب وأفلت</p>
                            </div>
                            <p className="text-xs text-gray-500">
                              PDF, JPG, PNG حتى 10MB
                            </p>
                            {newRecord.file && (
                              <p className="text-sm text-primary-600">
                                تم اختيار: {newRecord.file.name}
                              </p>
                            )}
                            {showEditModal && selectedRecord?.filePath && !newRecord.file && (
                              <p className="text-sm text-blue-600">
                                <a href={selectedRecord.filePath} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1">
                                  <FileText size={14} />
                                  <span>عرض الملف الحالي</span>
                                </a>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="modal-footer">
                  <button
                    type="button"
                    className="modal-cancel-btn"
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
                    className={`modal-submit-btn ${
                      showEditModal
                        ? 'modal-submit-btn-yellow'
                        : 'modal-submit-btn-primary'
                    }`}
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
      {showViewModal && selectedRecord && (
        <div className="modal-container">
          <div className="modal-wrapper">
            <div className="modal-header modal-header-blue">
              <h2 className="modal-title">تفاصيل العقد الإداري</h2>
              <button 
                className="modal-close"
                onClick={() => setShowViewModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-section">
                <h3 className="form-section-title">معلومات المستفيد</h3>
                <div className="info-panel">
                  <div>
                    <p className="info-label">الاسم الكامل</p>
                    <p className="info-value">
                      {selectedRecord.beneficiary.firstName || ''} {selectedRecord.beneficiary.lastName || ''}
                    </p>
                  </div>
                  <div>
                    <p className="info-label">رقم التعريف الوطني</p>
                    <p className="info-value">{selectedRecord.beneficiary.nationalId || ''}</p>
                  </div>
                  <div>
                    <p className="info-label">المحيط</p>
                    <p className="info-value">{selectedRecord.beneficiary.areaName || selectedRecord.beneficiary.area?.name || ''}</p>
                  </div>
                  <div>
                    <p className="info-label">رقم القطعة</p>
                    <p className="info-value">{selectedRecord.beneficiary.plotNumber || ''}</p>
                  </div>
                  <div>
                    <p className="info-label">رقم القرار</p>
                    <p className="info-value">{selectedRecord.beneficiary.decisionNumber || ''}</p>
                  </div>
                  <div>
                    <p className="info-label">تاريخ القرار</p>
                    <p className="info-value">{selectedRecord.beneficiary.decisionDate || ''}</p>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3 className="form-section-title">معلومات العقد</h3>
                <div className="info-panel">
                  <div>
                    <p className="info-label">رقم العقد</p>
                    <p className="info-value">{selectedRecord.contractNumber}</p>
                  </div>
                  <div>
                    <p className="info-label">تاريخ العقد</p>
                    <p className="info-value">{selectedRecord.contractDate}</p>
                  </div>
                  <div>
                    <p className="info-label">تاريخ الحجم</p>
                    <p className="info-value">{selectedRecord.registrationDate}</p>
                  </div>
                  <div>
                    <p className="info-label">رقم الحجم</p>
                    <p className="info-value">{selectedRecord.volumeNumber}</p>
                  </div>
                  {selectedRecord.notes && (
                    <div className="md:col-span-2">
                      <p className="info-label">ملاحظات</p>
                      <p className="info-value">{selectedRecord.notes}</p>
                    </div>
                  )}
                  {selectedRecord.filePath && (
                    <div className="md:col-span-2">
                      <p className="info-label">الملف</p>
                      <a 
                        href={selectedRecord.filePath} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                      >
                        <FileText size={16} />
                        <span>عرض ملف العقد</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setShowViewModal(false)}
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedRecord && (
        <div className="modal-container">
          <div className="modal-wrapper max-w-md">
            <div className="modal-header modal-header-red">
              <h2 className="modal-title">تأكيد الحذف</h2>
              <button 
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="flex items-center gap-3 text-red-600 mb-4">
                <AlertTriangle size={24} />
                <h3 className="text-lg font-semibold">هل أنت متأكد من حذف هذا السجل؟</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                سيتم حذف سجل العقد الإداري للمستفيد{' '}
                <span className="font-semibold">
                  {selectedRecord.beneficiary.firstName || ''} {selectedRecord.beneficiary.lastName || ''}
                </span>
                . هذا الإجراء لا يمكن التراجع عنه.
              </p>
              
              <div className="modal-footer">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setShowDeleteModal(false)}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  disabled={loading}
                  className="modal-submit-btn modal-submit-btn-red"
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

export default AdministrativeContract;