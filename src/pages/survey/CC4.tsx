import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Calendar, FileText, Eye, AlertTriangle, Check, Upload, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { Beneficiary } from '../../types';
import { beneficiariesAPI, surveyAPI } from '../../services/api';

interface CC4Record {
  id: string;
  status: 'موجب' | 'سالب';
  number?: string;
  date?: string;
  notes?: string;
  filePath?: string;
  createdAt?: string;
  beneficiary: Beneficiary;
}

const CC4: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<CC4Record | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useState({
    decisionNumber: '',
    decisionDate: ''
  });
  const [beneficiaryData, setBeneficiaryData] = useState<Beneficiary | null>(null);
  const [newRecord, setNewRecord] = useState<{
    beneficiaryId?: string;
    status: 'موجب' | 'سالب';
    number?: string;
    date?: string;
    notes?: string;
    file?: File;
  }>({
    status: 'موجب',
    number: '',
    date: '',
    notes: ''
  });
  const [records, setRecords] = useState<CC4Record[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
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
        const response = await surveyAPI.getCC4Records();
        if (response.success) {
          setRecords(response.data);
        } else {
          setError('فشل في جلب البيانات');
        }
      } catch (err) {
        console.error('Error fetching CC4 records:', err);
        setError('حدث خطأ أثناء جلب البيانات');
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
        
        // Check if the beneficiary already has a CC4 record
        const existingRecord = records.find(record => 
          record.beneficiary.id === beneficiary.id
        );

        if (existingRecord) {
          setError('يوجد بالفعل سجل CC4 لهذا المستفيد.');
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
      setError('حدث خطأ أثناء البحث عن المستفيد');
      setBeneficiaryData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewRecord(prev => ({ ...prev, [name]: value }));
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      status: '',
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
      
      const formData = new FormData();
      formData.append('beneficiaryId', newRecord.beneficiaryId);
      formData.append('status', newRecord.status);
      
      if (newRecord.status === 'موجب') {
        if (!newRecord.number || !newRecord.date) {
          setError('يرجى إدخال رقم وتاريخ CC4');
          return;
        }
        formData.append('number', newRecord.number);
        formData.append('date', newRecord.date);
      }
      
      if (newRecord.notes) {
        formData.append('notes', newRecord.notes);
      }
      
      if (newRecord.file) {
        formData.append('file', newRecord.file);
      }
      
      const response = await surveyAPI.createCC4(formData);
      
      if (response.success) {
        // Add the new record to the state
        setRecords(prev => [response.data, ...prev]);
        
        // Reset form and close modal
        setNewRecord({
          status: 'موجب',
          number: '',
          date: '',
          notes: ''
        });
        setBeneficiaryData(null);
        setShowAddForm(false);
      } else {
        setError(response.message || 'فشل في إنشاء سجل CC4');
      }
    } catch (err) {
      console.error('Error creating CC4 record:', err);
      setError('حدث خطأ أثناء إنشاء سجل CC4');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (record: CC4Record) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  const handleEdit = (record: CC4Record) => {
    setSelectedRecord(record);
    setNewRecord({
      beneficiaryId: record.beneficiary.id,
      status: record.status,
      number: record.number || '',
      date: record.date || '',
      notes: record.notes || ''
    });
    setShowEditModal(true);
  };

  const handleDelete = (record: CC4Record) => {
    setSelectedRecord(record);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedRecord) return;
    
    try {
      setLoading(true);
      
      const response = await surveyAPI.deleteCC4(selectedRecord.id);
      
      if (response.success) {
        // Remove the record from the state
        setRecords(prev => prev.filter(record => record.id !== selectedRecord.id));
        
        // Close modal
        setShowDeleteModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || 'فشل في حذف سجل CC4');
      }
    } catch (err) {
      console.error('Error deleting CC4 record:', err);
      setError('حدث خطأ أثناء حذف سجل CC4');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    
    try {
      setLoading(true);
      
      const formData = new FormData();
      formData.append('status', newRecord.status);
      
      if (newRecord.status === 'موجب') {
        if (!newRecord.number || !newRecord.date) {
          setError('يرجى إدخال رقم وتاريخ CC4');
          return;
        }
        formData.append('number', newRecord.number);
        formData.append('date', newRecord.date);
      }
      
      if (newRecord.notes) {
        formData.append('notes', newRecord.notes);
      }
      
      if (newRecord.file) {
        formData.append('file', newRecord.file);
      }
      
      const response = await surveyAPI.updateCC4(selectedRecord.id, formData);
      
      if (response.success) {
        // Update the record in the state
        setRecords(prev => 
          prev.map(record => record.id === selectedRecord.id ? response.data : record)
        );
        
        // Close modal
        setShowEditModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || 'فشل في تحديث سجل CC4');
      }
    } catch (err) {
      console.error('Error updating CC4 record:', err);
      setError('حدث خطأ أثناء تحديث سجل CC4');
    } finally {
      setLoading(false);
    }
  };

  // Filter records based on search term and filters
  const filteredRecords = records.filter(record => {
    // Search term filter
    const matchesSearch = 
      record.beneficiary.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.beneficiary.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.number && record.number.includes(searchTerm)) ||
      (record.beneficiary.nationalId && record.beneficiary.nationalId.includes(searchTerm));
    
    // Status filter
    const matchesStatus = !filters.status || record.status === filters.status;
    
    // Date range filter for positive CC4
    let matchesDateRange = true;
    if (record.status === 'موجب' && record.date) {
      const recordDate = new Date(record.date);
      if (filters.fromDate) {
        matchesDateRange = matchesDateRange && recordDate >= new Date(filters.fromDate);
      }
      if (filters.toDate) {
        matchesDateRange = matchesDateRange && recordDate <= new Date(filters.toDate);
      }
    }
    
    // Area filter
    const matchesArea = !filters.areaName || 
      (record.beneficiary.areaName && 
       record.beneficiary.areaName.toLowerCase().includes(filters.areaName.toLowerCase()));
    
    return matchesSearch && matchesStatus && matchesDateRange && matchesArea;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div className="mb-4 md:mb-0">
          <h2 className="text-lg font-semibold text-gray-800">CC4</h2>
          <p className="text-sm text-gray-600">إدارة سجلات CC4</p>
        </div>
        
        <button 
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={16} />
          <span>إضافة CC4 جديد</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
              placeholder="البحث في سجلات CC4..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button 
            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            <span>تصفية</span>
            {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <h3 className="text-md font-medium text-gray-700 mb-3">خيارات التصفية المتقدمة</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">جميع الحالات</option>
                  <option value="موجب">موجب</option>
                  <option value="سالب">سالب</option>
                </select>
              </div>
              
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
              
              <div className="md:col-span-4 flex justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  إعادة ضبط التصفية
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Records Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المستفيد
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المحيط
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  رقم القرار
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  حالة CC4
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  رقم CC4
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاريخ CC4
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
                      <span className="mr-2">جاري تحميل البيانات...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {record.beneficiary.firstName} {record.beneficiary.lastName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {record.beneficiary.nationalId}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.beneficiary.areaName || record.beneficiary.area?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.beneficiary.decisionNumber || record.beneficiary.decision?.number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        record.status === 'موجب' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.number || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.date || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleView(record)}
                          className="text-blue-600 hover:text-blue-900"
                          title="عرض التفاصيل"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleEdit(record)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="تعديل"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(record)}
                          className="text-red-600 hover:text-red-900"
                          title="حذف"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                    لا توجد سجلات مطابقة لمعايير البحث
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {(showAddForm || showEditModal) && (
        <div className="modal-container">
          <div className="modal-wrapper">
            <div className={`modal-header ${showEditModal ? 'modal-header-yellow' : 'modal-header-primary'}`}>
              <h2 className="modal-title">
                {showEditModal ? 'تعديل CC4' : 'إضافة CC4 جديد'}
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

                {/* CC4 Information */}
                {(beneficiaryData || showEditModal) && (
                  <div className="form-section">
                    <h3 className="form-section-title">معلومات CC4</h3>
                    <div className="form-grid">
                      <div>
                        <label className="form-label">
                          حالة CC4
                        </label>
                        <select
                          name="status"
                          value={newRecord.status}
                          onChange={handleInputChange}
                          className="form-input"
                          required
                        >
                          <option value="موجب">موجب</option>
                          <option value="سالب">سالب</option>
                        </select>
                      </div>
                      
                      {newRecord.status === 'موجب' && (
                        <>
                          <div>
                            <label className="form-label">
                              رقم CC4
                            </label>
                            <input
                              type="text"
                              name="number"
                              value={newRecord.number || ''}
                              onChange={handleInputChange}
                              className="form-input"
                              placeholder="أدخل رقم CC4"
                              required
                            />
                          </div>
                          
                          <div>
                            <label className="form-label">
                              تاريخ CC4
                            </label>
                            <input
                              type="date"
                              name="date"
                              value={newRecord.date || ''}
                              onChange={handleInputChange}
                              className="form-input"
                              required
                            />
                          </div>
                        </>
                      )}
                      
                      <div className={newRecord.status === 'موجب' ? "form-grid-full" : ""}>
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
                          ملف CC4
                        </label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                          <div className="space-y-1 text-center">
                            <Upload size={24} className="mx-auto text-gray-400" />
                            <div className="flex text-sm text-gray-600">
                              <label htmlFor="cc4-file" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                                <span>اختر ملف</span>
                                <input
                                  id="cc4-file"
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
              <h2 className="modal-title">تفاصيل CC4</h2>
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
                    <p className="info-value">{selectedRecord.beneficiary.decisionNumber || selectedRecord.beneficiary.decision?.number || ''}</p>
                  </div>
                  <div>
                    <p className="info-label">تاريخ القرار</p>
                    <p className="info-value">{selectedRecord.beneficiary.decisionDate || selectedRecord.beneficiary.decision?.date || ''}</p>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3 className="form-section-title">معلومات CC4</h3>
                <div className="info-panel">
                  <div>
                    <p className="info-label">حالة CC4</p>
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      selectedRecord.status === 'موجب' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedRecord.status}
                    </span>
                  </div>
                  {selectedRecord.status === 'موجب' && (
                    <>
                      <div>
                        <p className="info-label">رقم CC4</p>
                        <p className="info-value">{selectedRecord.number || ''}</p>
                      </div>
                      <div>
                        <p className="info-label">تاريخ CC4</p>
                        <p className="info-value">{selectedRecord.date || ''}</p>
                      </div>
                    </>
                  )}
                  {selectedRecord.notes && (
                    <div className={selectedRecord.status === 'موجب' ? "md:col-span-1" : "md:col-span-2"}>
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
                        <span>عرض ملف CC4</span>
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
                سيتم حذف سجل CC4 للمستفيد{' '}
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

export default CC4;