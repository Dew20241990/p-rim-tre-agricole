import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Calendar, FileText, Eye, AlertTriangle, Check, Upload, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { Beneficiary } from '../../types';
import { beneficiariesAPI, surveyAPI } from '../../services/api';

interface LandRegistryRecord {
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

const LandRegistry: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<LandRegistryRecord | null>(null);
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
  const [records, setRecords] = useState<LandRegistryRecord[]>([]);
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
        const response = await surveyAPI.getLandRegistryRecords();
        if (response.success) {
          setRecords(response.data);
        } else {
          setError('فشل في جلب البيانات');
        }
      } catch (err) {
        console.error('Error fetching land registry records:', err);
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
        
        // Check if the beneficiary already has a land registry record
        const existingRecord = records.find(record => 
          record.beneficiary.id === beneficiary.id
        );

        if (existingRecord) {
          setError('يوجد بالفعل سجل دفتر عقاري لهذا المستفيد.');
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
        setLoading(false);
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
      
      const response = await surveyAPI.createLandRegistry(formData);
      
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
        setError(response.message || 'فشل في إنشاء سجل الدفتر العقاري');
      }
    } catch (err) {
      console.error('Error creating land registry record:', err);
      setError('حدث خطأ أثناء إنشاء سجل الدفتر العقاري');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (record: LandRegistryRecord) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  const handleEdit = (record: LandRegistryRecord) => {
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

  const handleDelete = (record: LandRegistryRecord) => {
    setSelectedRecord(record);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedRecord) return;
    
    try {
      setLoading(true);
      
      const response = await surveyAPI.deleteLandRegistry(selectedRecord.id);
      
      if (response.success) {
        // Remove the record from the state
        setRecords(prev => prev.filter(record => record.id !== selectedRecord.id));
        
        // Close modal
        setShowDeleteModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || 'فشل في حذف سجل الدفتر العقاري');
      }
    } catch (err) {
      console.error('Error deleting land registry record:', err);
      setError('حدث خطأ أثناء حذف سجل الدفتر العقاري');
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
      
      const response = await surveyAPI.updateLandRegistry(selectedRecord.id, formData);
      
      if (response.success) {
        // Update the record in the state
        setRecords(prev => 
          prev.map(record => record.id === selectedRecord.id ? response.data : record)
        );
        
        // Close modal
        setShowEditModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || 'فشل في تحديث سجل الدفتر العقاري');
      }
    } catch (err) {
      console.error('Error updating land registry record:', err);
      setError('حدث خطأ أثناء تحديث سجل الدفتر العقاري');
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
      record.contractNumber.includes(searchTerm) ||
      record.beneficiary.nationalId.includes(searchTerm);
    
    // Date range filter
    let matchesDateRange = true;
    const registrationDate = new Date(record.registrationDate);
    if (filters.fromDate) {
      matchesDateRange = matchesDateRange && registrationDate >= new Date(filters.fromDate);
    }
    if (filters.toDate) {
      matchesDateRange = matchesDateRange && registrationDate <= new Date(filters.toDate);
    }
    
    // Area filter
    const matchesArea = !filters.areaName || 
      (record.beneficiary.area?.name && 
       record.beneficiary.area.name.toLowerCase().includes(filters.areaName.toLowerCase()));
    
    return matchesSearch && matchesDateRange && matchesArea;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div className="mb-4 md:mb-0">
          <h2 className="text-lg font-semibold text-gray-800">الدفتر العقاري</h2>
          <p className="text-sm text-gray-600">إدارة سجلات الدفتر العقاري</p>
        </div>
        
        <button 
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={16} />
          <span>إضافة دفتر عقاري جديد</span>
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
              placeholder="البحث في سجلات الدفتر العقاري..."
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">من تاريخ التربيعة</label>
                <input
                  type="date"
                  name="fromDate"
                  value={filters.fromDate}
                  onChange={handleFilterChange}
                  className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ التربيعة</label>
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
                  رقم العقد
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاريخ العقد
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاريخ التربيعة
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  رقم الحجم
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
                      {record.beneficiary.area?.name || record.beneficiary.areaName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.contractNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.contractDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.registrationDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.volumeNumber}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className={`flex items-center justify-between ${showEditModal ? 'bg-yellow-50' : 'bg-primary-50'} p-4 border-b ${showEditModal ? 'border-yellow-100' : 'border-primary-100'}`}>
              <h2 className="text-xl font-bold text-gray-800">
                {showEditModal ? 'تعديل الدفتر العقاري' : 'إضافة دفتر عقاري جديد'}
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
                          رقم القرار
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
                          تاريخ القرار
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
                        disabled={loading}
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
                            ? `${selectedRecord?.beneficiary.firstName} ${selectedRecord?.beneficiary.lastName}`
                            : `${beneficiaryData?.firstName} ${beneficiaryData?.lastName}`
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">رقم التعريف الوطني</p>
                        <p className="font-medium">
                          {showEditModal 
                            ? selectedRecord?.beneficiary.nationalId
                            : beneficiaryData?.nationalId
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">المحيط</p>
                        <p className="font-medium">
                          {showEditModal 
                            ? selectedRecord?.beneficiary.area?.name || selectedRecord?.beneficiary.areaName
                            : beneficiaryData?.area?.name || beneficiaryData?.areaName
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">رقم القطعة</p>
                        <p className="font-medium">
                          {showEditModal 
                            ? selectedRecord?.beneficiary.plotNumber
                            : beneficiaryData?.plotNumber
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Land Registry Information */}
                {(beneficiaryData || showEditModal) && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات الدفتر العقاري</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          رقم العقد
                        </label>
                        <input
                          type="text"
                          name="contractNumber"
                          value={newRecord.contractNumber}
                          onChange={handleInputChange}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          placeholder="أدخل رقم العقد"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          تاريخ العقد
                        </label>
                        <input
                          type="date"
                          name="contractDate"
                          value={newRecord.contractDate}
                          onChange={handleInputChange}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          تاريخ التربيعة
                        </label>
                        <input
                          type="date"
                          name="registrationDate"
                          value={newRecord.registrationDate}
                          onChange={handleInputChange}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          رقم الحجم
                        </label>
                        <input
                          type="text"
                          name="volumeNumber"
                          value={newRecord.volumeNumber}
                          onChange={handleInputChange}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          placeholder="أدخل رقم الحجم"
                          required
                        />
                      </div>
                      
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          ملاحظات
                        </label>
                        <textarea
                          name="notes"
                          value={newRecord.notes || ''}
                          onChange={handleInputChange}
                          rows={3}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          placeholder="أدخل ملاحظات إضافية"
                        />
                      </div>
                      
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          نسخة من الدفتر العقاري
                        </label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                          <div className="space-y-1 text-center">
                            <Upload size={24} className="mx-auto text-gray-400" />
                            <div className="flex text-sm text-gray-600">
                              <label htmlFor="registry-file" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                                <span>اختر ملف</span>
                                <input
                                  id="registry-file"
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
      {showViewModal && selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-blue-50 p-4 border-b border-blue-100">
              <h2 className="text-xl font-bold text-gray-800">تفاصيل الدفتر العقاري</h2>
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
                        {selectedRecord.beneficiary.firstName} {selectedRecord.beneficiary.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">رقم التعريف الوطني</p>
                      <p className="font-medium">{selectedRecord.beneficiary.nationalId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">المحيط</p>
                      <p className="font-medium">{selectedRecord.beneficiary.area?.name || selectedRecord.beneficiary.areaName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">رقم القطعة</p>
                      <p className="font-medium">{selectedRecord.beneficiary.plotNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">رقم القرار</p>
                      <p className="font-medium">{selectedRecord.beneficiary.decision?.number || selectedRecord.beneficiary.decisionNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ القرار</p>
                      <p className="font-medium">{selectedRecord.beneficiary.decision?.date || selectedRecord.beneficiary.decisionDate}</p>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات الدفتر العقاري</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-500">رقم العقد</p>
                      <p className="font-medium">{selectedRecord.contractNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ العقد</p>
                      <p className="font-medium">{selectedRecord.contractDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ التربيعة</p>
                      <p className="font-medium">{selectedRecord.registrationDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">رقم الحجم</p>
                      <p className="font-medium">{selectedRecord.volumeNumber}</p>
                    </div>
                    {selectedRecord.notes && (
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-500">ملاحظات</p>
                        <p className="font-medium">{selectedRecord.notes}</p>
                      </div>
                    )}
                    {selectedRecord.filePath && (
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-500">الملف</p>
                        <a 
                          href={selectedRecord.filePath} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                        >
                          <FileText size={16} />
                          <span>عرض ملف الدفتر العقاري</span>
                        </a>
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
      {showDeleteModal && selectedRecord && (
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
                سيتم حذف سجل الدفتر العقاري للمستفيد{' '}
                <span className="font-semibold">
                  {selectedRecord.beneficiary.firstName} {selectedRecord.beneficiary.lastName}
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

export default LandRegistry;