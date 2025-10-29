import React, { useState, useEffect } from 'react';
import { FileText, FileCheck, FileX, Plus, Edit, Trash2, X, Calendar, Eye, AlertTriangle, Check, Upload, Filter, ChevronDown, ChevronUp, Search, SlidersHorizontal } from 'lucide-react';
import { Beneficiary, DecisionModification, DecisionCancellation } from '../types';
import { beneficiariesAPI, decisionsAPI } from '../services/api';
import DataTable from '../components/DataTable';
import { TableColumn } from 'react-data-table-component';

const Decisions: React.FC = () => {
  const [activeTab, setActiveTab] = useState('modifications');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DecisionModification | DecisionCancellation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useState({
    decisionNumber: '',
    decisionDate: ''
  });
  const [beneficiaryData, setBeneficiaryData] = useState<Beneficiary | null>(null);
  const [newRecord, setNewRecord] = useState<{
    beneficiaryId?: string;
    decisionNumber: string;
    decisionDate: string;
    meetingRecordNumber: string;
    meetingRecordDate: string;
    modificationReason?: string;
    cancellationReason?: string;
    status?: string;
    notes?: string;
    file?: File;
  }>({
    decisionNumber: '',
    decisionDate: '',
    meetingRecordNumber: '',
    meetingRecordDate: '',
    modificationReason: '',
    cancellationReason: '',
    status: 'معلق',
    notes: ''
  });
  const [modifications, setModifications] = useState<DecisionModification[]>([]);
  const [cancellations, setCancellations] = useState<DecisionCancellation[]>([]);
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
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        if (activeTab === 'modifications') {
          const response = await decisionsAPI.getModifications();
          if (response.success) {
            setModifications(response.data);
          } else {
            setError(response.message || 'فشل في جلب بيانات تعديلات القرارات');
          }
        } else {
          const response = await decisionsAPI.getCancellations();
          if (response.success) {
            setCancellations(response.data);
          } else {
            setError(response.message || 'فشل في جلب بيانات إلغاء القرارات');
          }
        }
      } catch (err) {
        console.error(`Error fetching ${activeTab}:`, err);
        setError(`حدث خطأ أثناء جلب بيانات ${activeTab === 'modifications' ? 'تعديلات القرارات' : 'إلغاء القرارات'}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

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
        
        // Check if the beneficiary already has a record of this type
        let existingRecord = false;
        if (activeTab === 'modifications') {
          existingRecord = modifications.some(mod => mod.beneficiary.id === beneficiary.id);
        } else {
          existingRecord = cancellations.some(cancel => cancel.beneficiary.id === beneficiary.id);
        }

        if (existingRecord) {
          setError(`يوجد بالفعل سجل ${activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} لهذا المستفيد.`);
          setBeneficiaryData(null);
          return;
        }

        setBeneficiaryData(beneficiary);
        setNewRecord(prev => ({
          ...prev,
          beneficiaryId: beneficiary.id,
          decisionNumber: searchParams.decisionNumber,
          decisionDate: searchParams.decisionDate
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
      
      // Validate required fields
      if (!newRecord.decisionNumber || !newRecord.decisionDate || 
          !newRecord.meetingRecordNumber || !newRecord.meetingRecordDate) {
        setError('يرجى ملء جميع الحقول المطلوبة');
        return;
      }
      
      if (activeTab === 'modifications' && !newRecord.modificationReason) {
        setError('يرجى إدخال سبب التعديل');
        return;
      }
      
      if (activeTab === 'cancellations' && !newRecord.cancellationReason) {
        setError('يرجى إدخال سبب الإلغاء');
        return;
      }
      
      // Create form data for file upload
      const formData = new FormData();
      formData.append('beneficiaryId', newRecord.beneficiaryId);
      formData.append('decisionNumber', newRecord.decisionNumber);
      formData.append('decisionDate', newRecord.decisionDate);
      formData.append('meetingRecordNumber', newRecord.meetingRecordNumber);
      formData.append('meetingRecordDate', newRecord.meetingRecordDate);
      
      if (activeTab === 'modifications') {
        formData.append('modificationReason', newRecord.modificationReason || '');
      } else {
        formData.append('cancellationReason', newRecord.cancellationReason || '');
      }
      
      if (newRecord.notes) {
        formData.append('notes', newRecord.notes);
      }
      
      if (newRecord.file) {
        formData.append('file', newRecord.file);
      }
      
      let response;
      if (activeTab === 'modifications') {
        response = await decisionsAPI.createModification(formData);
      } else {
        response = await decisionsAPI.createCancellation(formData);
      }
      
      if (response.success) {
        // Add the new record to the state
        if (activeTab === 'modifications') {
          setModifications(prev => [response.data, ...prev]);
        } else {
          setCancellations(prev => [response.data, ...prev]);
        }
        
        // Reset form and close modal
        setNewRecord({
          decisionNumber: '',
          decisionDate: '',
          meetingRecordNumber: '',
          meetingRecordDate: '',
          modificationReason: '',
          cancellationReason: '',
          status: 'معلق',
          notes: ''
        });
        setBeneficiaryData(null);
        setShowAddForm(false);
      } else {
        setError(response.message || `فشل في إنشاء ${activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار`);
      }
    } catch (err) {
      console.error(`Error creating ${activeTab}:`, err);
      setError(`حدث خطأ أثناء إنشاء ${activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار`);
    } finally {
      setLoading(false);
    }
  };

  const handleView = (record: DecisionModification | DecisionCancellation) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  const handleEdit = (record: DecisionModification | DecisionCancellation) => {
    setSelectedRecord(record);
    setNewRecord({
      beneficiaryId: record.beneficiary.id,
      decisionNumber: record.decisionNumber,
      decisionDate: record.decisionDate,
      meetingRecordNumber: record.meetingRecordNumber,
      meetingRecordDate: record.meetingRecordDate,
      modificationReason: 'modificationReason' in record ? record.modificationReason : undefined,
      cancellationReason: 'cancellationReason' in record ? record.cancellationReason : undefined,
      status: record.status,
      notes: record.notes
    });
    setShowEditModal(true);
  };

  const handleDelete = (record: DecisionModification | DecisionCancellation) => {
    setSelectedRecord(record);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedRecord) return;
    
    try {
      setLoading(true);
      
      let response;
      if (activeTab === 'modifications') {
        response = await decisionsAPI.deleteModification(selectedRecord.id);
      } else {
        response = await decisionsAPI.deleteCancellation(selectedRecord.id);
      }
      
      if (response.success) {
        // Remove the record from the state
        if (activeTab === 'modifications') {
          setModifications(prev => prev.filter(mod => mod.id !== selectedRecord.id));
        } else {
          setCancellations(prev => prev.filter(cancel => cancel.id !== selectedRecord.id));
        }
        
        // Close modal
        setShowDeleteModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || `فشل في حذف ${activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار`);
      }
    } catch (err) {
      console.error(`Error deleting ${activeTab}:`, err);
      setError(`حدث خطأ أثناء حذف ${activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    
    try {
      setLoading(true);
      
      // Validate required fields
      if (!newRecord.meetingRecordNumber || !newRecord.meetingRecordDate) {
        setError('يرجى ملء جميع الحقول المطلوبة');
        return;
      }
      
      if (activeTab === 'modifications' && !newRecord.modificationReason) {
        setError('يرجى إدخال سبب التعديل');
        return;
      }
      
      if (activeTab === 'cancellations' && !newRecord.cancellationReason) {
        setError('يرجى إدخال سبب الإلغاء');
        return;
      }
      
      // Create form data for file upload
      const formData = new FormData();
      formData.append('meetingRecordNumber', newRecord.meetingRecordNumber);
      formData.append('meetingRecordDate', newRecord.meetingRecordDate);
      
      if (activeTab === 'modifications') {
        formData.append('modificationReason', newRecord.modificationReason || '');
      } else {
        formData.append('cancellationReason', newRecord.cancellationReason || '');
      }
      
      formData.append('status', newRecord.status || 'معلق');
      
      if (newRecord.notes) {
        formData.append('notes', newRecord.notes);
      }
      
      if (newRecord.file) {
        formData.append('file', newRecord.file);
      }
      
      let response;
      if (activeTab === 'modifications') {
        response = await decisionsAPI.updateModification(selectedRecord.id, formData);
      } else {
        response = await decisionsAPI.updateCancellation(selectedRecord.id, formData);
      }
      
      if (response.success) {
        // Update the record in the state
        if (activeTab === 'modifications') {
          setModifications(prev => 
            prev.map(mod => mod.id === selectedRecord.id ? response.data : mod)
          );
        } else {
          setCancellations(prev => 
            prev.map(cancel => cancel.id === selectedRecord.id ? response.data : cancel)
          );
        }
        
        // Close modal
        setShowEditModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || `فشل في تحديث ${activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار`);
      }
    } catch (err) {
      console.error(`Error updating ${activeTab}:`, err);
      setError(`حدث خطأ أثناء تحديث ${activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار`);
    } finally {
      setLoading(false);
    }
  };

  // Filter records based on search term and filters
  const filteredRecords = activeTab === 'modifications' 
    ? modifications.filter(mod => {
        // Search term filter
        const matchesSearch = 
          mod.beneficiary.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          mod.beneficiary.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          mod.decisionNumber.includes(searchTerm) ||
          mod.meetingRecordNumber.includes(searchTerm) ||
          (mod.beneficiary.nationalId && mod.beneficiary.nationalId.includes(searchTerm));
        
        // Status filter
        const matchesStatus = !filters.status || mod.status === filters.status;
        
        // Date range filter
        let matchesDateRange = true;
        const meetingDate = new Date(mod.meetingRecordDate);
        if (filters.fromDate) {
          matchesDateRange = matchesDateRange && meetingDate >= new Date(filters.fromDate);
        }
        if (filters.toDate) {
          matchesDateRange = matchesDateRange && meetingDate <= new Date(filters.toDate);
        }
        
        // Area filter
        const matchesArea = !filters.areaName || 
          (mod.beneficiary.area?.name && 
           mod.beneficiary.area.name.toLowerCase().includes(filters.areaName.toLowerCase()));
        
        return matchesSearch && matchesStatus && matchesDateRange && matchesArea;
      })
    : cancellations.filter(cancel => {
        // Search term filter
        const matchesSearch = 
          cancel.beneficiary.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          cancel.beneficiary.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          cancel.decisionNumber.includes(searchTerm) ||
          cancel.meetingRecordNumber.includes(searchTerm) ||
          (cancel.beneficiary.nationalId && cancel.beneficiary.nationalId.includes(searchTerm));
        
        // Status filter
        const matchesStatus = !filters.status || cancel.status === filters.status;
        
        // Date range filter
        let matchesDateRange = true;
        const meetingDate = new Date(cancel.meetingRecordDate);
        if (filters.fromDate) {
          matchesDateRange = matchesDateRange && meetingDate >= new Date(filters.fromDate);
        }
        if (filters.toDate) {
          matchesDateRange = matchesDateRange && meetingDate <= new Date(filters.toDate);
        }
        
        // Area filter
        const matchesArea = !filters.areaName || 
          (cancel.beneficiary.area?.name && 
           cancel.beneficiary.area.name.toLowerCase().includes(filters.areaName.toLowerCase()));
        
        return matchesSearch && matchesStatus && matchesDateRange && matchesArea;
      });

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'مقبول':
        return 'bg-green-100 text-green-800';
      case 'مرفوض':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  // Define columns for DataTable
  const modificationColumns: TableColumn<DecisionModification>[] = [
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
      selector: row => row.beneficiary.area?.name || '',
      sortable: true,
    },
    {
      name: 'رقم القرار',
      selector: row => row.decisionNumber,
      sortable: true,
    },
    {
      name: 'تاريخ القرار',
      selector: row => row.decisionDate,
      sortable: true,
    },
    {
      name: 'سبب التعديل',
      selector: row => row.modificationReason,
      sortable: true,
      wrap: true,
    },
    {
      name: 'الحالة',
      selector: row => row.status || '',
      sortable: true,
      cell: row => (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(row.status || '')}`}>
          {row.status}
        </span>
      ),
    },
    {
      name: 'الإجراءات',
      cell: row => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleView(row)}
            className="text-blue-600 hover:text-blue-900 transition-colors"
            title="عرض التفاصيل"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleEdit(row)}
            className="text-yellow-600 hover:text-yellow-900 transition-colors"
            title="تعديل"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => handleDelete(row)}
            className="text-red-600 hover:text-red-900 transition-colors"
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

  const cancellationColumns: TableColumn<DecisionCancellation>[] = [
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
      selector: row => row.beneficiary.area?.name || '',
      sortable: true,
    },
    {
      name: 'رقم القرار',
      selector: row => row.decisionNumber,
      sortable: true,
    },
    {
      name: 'تاريخ القرار',
      selector: row => row.decisionDate,
      sortable: true,
    },
    {
      name: 'سبب الإلغاء',
      selector: row => row.cancellationReason,
      sortable: true,
      wrap: true,
    },
    {
      name: 'الحالة',
      selector: row => row.status || '',
      sortable: true,
      cell: row => (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(row.status || '')}`}>
          {row.status}
        </span>
      ),
    },
    {
      name: 'الإجراءات',
      cell: row => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleView(row)}
            className="text-blue-600 hover:text-blue-900 transition-colors"
            title="عرض التفاصيل"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleEdit(row)}
            className="text-yellow-600 hover:text-yellow-900 transition-colors"
            title="تعديل"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => handleDelete(row)}
            className="text-red-600 hover:text-red-900 transition-colors"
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
        <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
        >
          <option value="">جميع الحالات</option>
          <option value="معلق">معلق</option>
          <option value="مقبول">مقبول</option>
          <option value="مرفوض">مرفوض</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">من تاريخ</label>
        <input
          type="date"
          name="fromDate"
          value={filters.fromDate}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ</label>
        <input
          type="date"
          name="toDate"
          value={filters.toDate}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">المحيط</label>
        <input
          type="text"
          name="areaName"
          value={filters.areaName}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
          placeholder="اسم المحيط"
        />
      </div>
      
      <div className="md:col-span-3 flex justify-end">
        <button
          type="button"
          onClick={resetFilters}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-sm transition-all"
        >
          إعادة ضبط التصفية
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">القرارات</h1>
        <p className="text-gray-600">إدارة تعديلات وإلغاء القرارات</p>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex space-x-4 rtl:space-x-reverse p-4">
            <button
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'modifications'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('modifications')}
            >
              <FileCheck size={18} />
              <span>تعديل القرارات</span>
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'cancellations'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('cancellations')}
            >
              <FileX size={18} />
              <span>إلغاء القرارات</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div className="mb-4 md:mb-0">
              <h2 className="text-lg font-semibold text-gray-800">
                {activeTab === 'modifications' ? 'تعديل القرارات' : 'إلغاء القرارات'}
              </h2>
              <p className="text-sm text-gray-600">
                {activeTab === 'modifications' 
                  ? 'إدارة طلبات تعديل القرارات للمستفيدين' 
                  : 'إدارة طلبات إلغاء القرارات للمستفيدين'}
              </p>
            </div>
            
            <button 
              className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors shadow-sm"
              onClick={() => setShowAddForm(true)}
            >
              <Plus size={16} />
              <span>
                {activeTab === 'modifications' ? 'إضافة تعديل جديد' : 'إضافة إلغاء جديد'}
              </span>
            </button>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <Search size={18} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full p-2.5 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                  placeholder={`البحث في ${activeTab === 'modifications' ? 'تعديلات' : 'إلغاءات'} القرارات...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <button 
                className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg hover:bg-gray-200 transition-colors shadow-sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal size={16} />
                <span>تصفية متقدمة</span>
                {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="bg-gray-50 p-4 rounded-lg mb-4 animate-fadeIn">
                <h3 className="text-md font-medium text-gray-700 mb-3">خيارات التصفية المتقدمة</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
                    <select
                      name="status"
                      value={filters.status}
                      onChange={handleFilterChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                    >
                      <option value="">جميع الحالات</option>
                      <option value="معلق">معلق</option>
                      <option value="مقبول">مقبول</option>
                      <option value="مرفوض">مرفوض</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">من تاريخ</label>
                    <input
                      type="date"
                      name="fromDate"
                      value={filters.fromDate}
                      onChange={handleFilterChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ</label>
                    <input
                      type="date"
                      name="toDate"
                      value={filters.toDate}
                      onChange={handleFilterChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">المحيط</label>
                    <input
                      type="text"
                      name="areaName"
                      value={filters.areaName}
                      onChange={handleFilterChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                      placeholder="اسم المحيط"
                    />
                  </div>
                  
                  <div className="md:col-span-3 flex justify-end">
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-sm transition-all"
                    >
                      إعادة ضبط التصفية
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* DataTable Component */}
          <DataTable
            columns={activeTab === 'modifications' ? modificationColumns : cancellationColumns}
            data={filteredRecords}
            title={activeTab === 'modifications' ? 'سجلات تعديل القرارات' : 'سجلات إلغاء القرارات'}
            loading={isLoading}
            pagination
            searchable
            searchPlaceholder={`البحث عن ${activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} قرار...`}
            searchField={["beneficiary.firstName", "beneficiary.lastName", "beneficiary.nationalId", "decisionNumber"]}
            filterComponent={FilterComponent}
            paginationPerPage={10}
            paginationRowsPerPageOptions={[10, 25, 50, 100]}
            onRowClicked={handleView}
          />
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {(showAddForm || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className={`flex items-center justify-between ${showEditModal ? 'bg-gradient-to-r from-yellow-50 to-yellow-100' : 'bg-gradient-to-r from-primary-50 to-primary-100'} p-4 border-b ${showEditModal ? 'border-yellow-100' : 'border-primary-100'}`}>
              <h2 className="text-xl font-bold text-gray-800">
                {showEditModal 
                  ? `تعديل ${activeTab === 'modifications' ? 'تعديل القرار' : 'إلغاء القرار'}`
                  : `إضافة ${activeTab === 'modifications' ? 'تعديل قرار' : 'إلغاء قرار'} جديد`}
              </h2>
              <button 
                className="text-gray-500 hover:text-gray-700 transition-colors"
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
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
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
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={searchBeneficiary}
                        disabled={!searchParams.decisionNumber || !searchParams.decisionDate || loading}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-secondary-600 rounded-md hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-500 disabled:opacity-50 shadow-sm"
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

                {/* Decision Information */}
                {(beneficiaryData || showEditModal) && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      معلومات {activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {!showEditModal && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              رقم القرار <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="decisionNumber"
                              value={newRecord.decisionNumber}
                              onChange={handleInputChange}
                              className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                              placeholder="أدخل رقم القرار"
                              required
                              readOnly
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              تاريخ القرار <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="date"
                              name="decisionDate"
                              value={newRecord.decisionDate}
                              onChange={handleInputChange}
                              className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                              required
                              readOnly
                            />
                          </div>
                        </>
                      )}
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          رقم محضر الاجتماع <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="meetingRecordNumber"
                          value={newRecord.meetingRecordNumber}
                          onChange={handleInputChange}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                          placeholder="أدخل رقم محضر الاجتماع"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          تاريخ محضر الاجتماع <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          name="meetingRecordDate"
                          value={newRecord.meetingRecordDate}
                          onChange={handleInputChange}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                          required
                        />
                      </div>
                      
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          سبب {activeTab === 'modifications' ? 'التعديل' : 'الإلغاء'} <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          name={activeTab === 'modifications' ? 'modificationReason' : 'cancellationReason'}
                          value={activeTab === 'modifications' ? newRecord.modificationReason : newRecord.cancellationReason}
                          onChange={handleInputChange}
                          rows={3}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                          placeholder={`أدخل سبب ${activeTab === 'modifications' ? 'التعديل' : 'الإلغاء'}`}
                          required
                        />
                      </div>

                      {showEditModal && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            الحالة
                          </label>
                          <select
                            name="status"
                            value={newRecord.status}
                            onChange={handleInputChange}
                            className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                            required
                          >
                            <option value="معلق">معلق</option>
                            <option value="مقبول">مقبول</option>
                            <option value="مرفوض">مرفوض</option>
                          </select>
                        </div>
                      )}
                      
                      <div className={showEditModal ? "md:col-span-1" : "md:col-span-2"}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          ملاحظات
                        </label>
                        <textarea
                          name="notes"
                          value={newRecord.notes || ''}
                          onChange={handleInputChange}
                          rows={3}
                          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                          placeholder="أدخل ملاحظات إضافية"
                        />
                      </div>
                      
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          نسخة من محضر الاجتماع
                        </label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                          <div className="space-y-1 text-center">
                            <Upload size={24} className="mx-auto text-gray-400" />
                            <div className="flex text-sm text-gray-600">
                              <label htmlFor="meeting-record-file" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                                <span>اختر ملف</span>
                                <input
                                  id="meeting-record-file"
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
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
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
                    } disabled:opacity-50 shadow-sm`}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-blue-100 p-4 border-b border-blue-100">
              <h2 className="text-xl font-bold text-gray-800">
                تفاصيل {activeTab === 'modifications' ? 'تعديل القرار' : 'إلغاء القرار'}
              </h2>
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
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    معلومات {activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-500">رقم القرار</p>
                      <p className="font-medium">{selectedRecord.decisionNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ القرار</p>
                      <p className="font-medium">{selectedRecord.decisionDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">رقم محضر الاجتماع</p>
                      <p className="font-medium">{selectedRecord.meetingRecordNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ محضر الاجتماع</p>
                      <p className="font-medium">{selectedRecord.meetingRecordDate}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">
                        سبب {activeTab === 'modifications' ? 'التعديل' : 'الإلغاء'}
                      </p>
                      <p className="font-medium">
                        {activeTab === 'modifications' 
                          ? (selectedRecord as DecisionModification).modificationReason 
                          : (selectedRecord as DecisionCancellation).cancellationReason}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">الحالة</p>
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(selectedRecord.status || '')}`}>
                        {selectedRecord.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">تاريخ الإنشاء</p>
                      <p className="font-medium">{selectedRecord.createdAt}</p>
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
                          <span>عرض ملف المحضر</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-red-50 to-red-100 p-4 border-b border-red-100">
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
                سيتم حذف سجل {activeTab === 'modifications' ? 'تعديل' : 'إلغاء'} القرار للمستفيد{' '}
                <span className="font-semibold">
                  {selectedRecord.beneficiary.firstName} {selectedRecord.beneficiary.lastName}
                </span>
                . هذا الإجراء لا يمكن التراجع عنه.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                  onClick={() => setShowDeleteModal(false)}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 shadow-sm"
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

export default Decisions;