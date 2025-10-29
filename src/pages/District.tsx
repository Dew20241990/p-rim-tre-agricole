import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Calendar, FileText, Eye, AlertTriangle, Check, Upload, Filter, ChevronDown, ChevronUp, User, Users } from 'lucide-react';
import { districtAPI } from '../services/api';
import DataTable from '../components/DataTable';
import { TableColumn } from 'react-data-table-component';

interface Spouse {
  id?: string;
  nationalId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  residencePlace: string;
  fatherName: string;
  motherName: string;
  motherLastName: string;
}

interface Beneficiary {
  id?: string;
  nationalId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  residencePlace: string;
  fatherName: string;
  motherName: string;
  motherLastName: string;
  maritalStatus: 'متزوج' | 'اعزب';
  status?: 'معالج' | 'قيد المعالجة' | 'مرفوض';
  notes?: string;
  spouse?: Spouse;
}

interface DistrictRecord {
  id: string;
  number: string;
  date: string;
  subject: string;
  filePath?: string;
  status?: 'جديد' | 'قيد المعالجة' | 'مكتمل';
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  beneficiaries: Beneficiary[];
}

const District: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DistrictRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [records, setRecords] = useState<DistrictRecord[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    fromDate: '',
    toDate: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [newRecord, setNewRecord] = useState<{
    number: string;
    date: string;
    subject: string;
    status?: 'جديد' | 'قيد المعالجة' | 'مكتمل';
    notes?: string;
    file?: File;
    beneficiaries: Beneficiary[];
  }>({
    number: '',
    date: '',
    subject: '',
    status: 'جديد',
    notes: '',
    beneficiaries: []
  });
  const [showBeneficiaryForm, setShowBeneficiaryForm] = useState(false);
  const [currentBeneficiary, setCurrentBeneficiary] = useState<Beneficiary>({
    nationalId: '',
    firstName: '',
    lastName: '',
    birthDate: '',
    birthPlace: '',
    residencePlace: '',
    fatherName: '',
    motherName: '',
    motherLastName: '',
    maritalStatus: 'اعزب',
    status: 'قيد المعالجة'
  });
  const [editingBeneficiaryIndex, setEditingBeneficiaryIndex] = useState<number | null>(null);

  // Load data on component mount
  useEffect(() => {
    const fetchRecords = async () => {
      try {
        setIsLoading(true);
        const response = await districtAPI.getRecords();
        if (response.success) {
          setRecords(response.data);
        } else {
          setError('فشل في جلب البيانات');
        }
      } catch (err) {
        console.error('Error fetching district records:', err);
        setError('حدث خطأ أثناء جلب البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecords();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewRecord(prev => ({ ...prev, [name]: value }));
  };

  const handleBeneficiaryInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCurrentBeneficiary(prev => ({ ...prev, [name]: value }));
  };

  const handleSpouseInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCurrentBeneficiary(prev => ({
      ...prev,
      spouse: {
        ...prev.spouse!,
        [name]: value
      }
    }));
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      status: '',
      fromDate: '',
      toDate: ''
    });
    setSearchTerm('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewRecord(prev => ({ ...prev, file: e.target.files![0] }));
    }
  };

  const addBeneficiary = () => {
    // Validate beneficiary data
    if (!currentBeneficiary.nationalId || !currentBeneficiary.firstName || !currentBeneficiary.lastName || 
        !currentBeneficiary.birthDate || !currentBeneficiary.birthPlace || !currentBeneficiary.residencePlace || 
        !currentBeneficiary.fatherName || !currentBeneficiary.motherName || !currentBeneficiary.motherLastName) {
      setError('يرجى ملء جميع حقول المستفيد المطلوبة');
      return;
    }

    // Validate spouse data if married
    if (currentBeneficiary.maritalStatus === 'متزوج') {
      if (!currentBeneficiary.spouse || !currentBeneficiary.spouse.nationalId || !currentBeneficiary.spouse.firstName || 
          !currentBeneficiary.spouse.lastName || !currentBeneficiary.spouse.birthDate || !currentBeneficiary.spouse.birthPlace || 
          !currentBeneficiary.spouse.residencePlace || !currentBeneficiary.spouse.fatherName || 
          !currentBeneficiary.spouse.motherName || !currentBeneficiary.spouse.motherLastName) {
        setError('يرجى ملء جميع حقول الزوج/الزوجة المطلوبة');
        return;
      }
    }

    if (editingBeneficiaryIndex !== null) {
      // Update existing beneficiary
      const updatedBeneficiaries = [...newRecord.beneficiaries];
      updatedBeneficiaries[editingBeneficiaryIndex] = currentBeneficiary;
      setNewRecord(prev => ({ ...prev, beneficiaries: updatedBeneficiaries }));
      setEditingBeneficiaryIndex(null);
    } else {
      // Add new beneficiary
      setNewRecord(prev => ({
        ...prev,
        beneficiaries: [...prev.beneficiaries, currentBeneficiary]
      }));
    }

    // Reset current beneficiary
    setCurrentBeneficiary({
      nationalId: '',
      firstName: '',
      lastName: '',
      birthDate: '',
      birthPlace: '',
      residencePlace: '',
      fatherName: '',
      motherName: '',
      motherLastName: '',
      maritalStatus: 'اعزب',
      status: 'قيد المعالجة'
    });

    setShowBeneficiaryForm(false);
    setError('');
  };

  const editBeneficiary = (index: number) => {
    setCurrentBeneficiary(newRecord.beneficiaries[index]);
    setEditingBeneficiaryIndex(index);
    setShowBeneficiaryForm(true);
  };

  const removeBeneficiary = (index: number) => {
    const updatedBeneficiaries = [...newRecord.beneficiaries];
    updatedBeneficiaries.splice(index, 1);
    setNewRecord(prev => ({ ...prev, beneficiaries: updatedBeneficiaries }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      // Validate required fields
      if (!newRecord.number || !newRecord.date || !newRecord.subject) {
        setError('يرجى ملء جميع الحقول المطلوبة');
        setLoading(false);
        return;
      }
      
      // Create form data for file upload
      const formData = new FormData();
      formData.append('number', newRecord.number);
      formData.append('date', newRecord.date);
      formData.append('subject', newRecord.subject);
      
      if (newRecord.status) {
        formData.append('status', newRecord.status);
      }
      
      if (newRecord.notes) {
        formData.append('notes', newRecord.notes);
      }
      
      if (newRecord.file) {
        formData.append('recordFile', newRecord.file);
      }
      
      // Add beneficiaries as JSON string
      if (newRecord.beneficiaries.length > 0) {
        formData.append('beneficiaries', JSON.stringify(newRecord.beneficiaries));
      }
      
      const response = await districtAPI.createRecord(formData);
      
      if (response.success) {
        // Add the new record to the state
        setRecords(prev => [response.data, ...prev]);
        
        // Reset form and close modal
        setNewRecord({
          number: '',
          date: '',
          subject: '',
          status: 'جديد',
          notes: '',
          beneficiaries: []
        });
        setShowAddForm(false);
      } else {
        setError(response.message || 'فشل في إنشاء محضر الدائرة');
      }
    } catch (err) {
      console.error('Error creating district record:', err);
      setError('حدث خطأ أثناء إنشاء محضر الدائرة');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (record: DistrictRecord) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  const handleEdit = (record: DistrictRecord) => {
    setSelectedRecord(record);
    setNewRecord({
      number: record.number,
      date: record.date,
      subject: record.subject,
      status: record.status || 'جديد',
      notes: record.notes || '',
      beneficiaries: record.beneficiaries
    });
    setShowEditModal(true);
  };

  const handleDelete = (record: DistrictRecord) => {
    setSelectedRecord(record);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedRecord) return;
    
    try {
      setLoading(true);
      
      const response = await districtAPI.deleteRecord(selectedRecord.id);
      
      if (response.success) {
        // Remove the record from the state
        setRecords(prev => prev.filter(record => record.id !== selectedRecord.id));
        
        // Close modal
        setShowDeleteModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || 'فشل في حذف محضر الدائرة');
      }
    } catch (err) {
      console.error('Error deleting district record:', err);
      setError('حدث خطأ أثناء حذف محضر الدائرة');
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
      formData.append('number', newRecord.number);
      formData.append('date', newRecord.date);
      formData.append('subject', newRecord.subject);
      
      if (newRecord.status) {
        formData.append('status', newRecord.status);
      }
      
      if (newRecord.notes) {
        formData.append('notes', newRecord.notes);
      }
      
      if (newRecord.file) {
        formData.append('recordFile', newRecord.file);
      }
      
      // Add beneficiaries as JSON string
      if (newRecord.beneficiaries.length > 0) {
        formData.append('beneficiaries', JSON.stringify(newRecord.beneficiaries));
      }
      
      const response = await districtAPI.updateRecord(selectedRecord.id, formData);
      
      if (response.success) {
        // Update the record in the state
        setRecords(prev => 
          prev.map(record => record.id === selectedRecord.id ? response.data : record)
        );
        
        // Close modal
        setShowEditModal(false);
        setSelectedRecord(null);
      } else {
        setError(response.message || 'فشل في تحديث محضر الدائرة');
      }
    } catch (err) {
      console.error('Error updating district record:', err);
      setError('حدث خطأ أثناء تحديث محضر الدائرة');
    } finally {
      setLoading(false);
    }
  };

  // Filter records based on search term and filters
  const filteredRecords = records.filter(record => {
    // Search term filter
    const matchesSearch = 
      record.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.beneficiaries && record.beneficiaries.some(b => 
        `${b.firstName} ${b.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.nationalId.includes(searchTerm)
      ));
    
    // Status filter
    const matchesStatus = !filters.status || record.status === filters.status;
    
    // Date range filter
    let matchesDateRange = true;
    const recordDate = new Date(record.date);
    if (filters.fromDate) {
      matchesDateRange = matchesDateRange && recordDate >= new Date(filters.fromDate);
    }
    if (filters.toDate) {
      matchesDateRange = matchesDateRange && recordDate <= new Date(filters.toDate);
    }
    
    return matchesSearch && matchesStatus && matchesDateRange;
  });

  const getStatusClass = (status?: string) => {
    switch (status) {
      case 'مكتمل':
        return 'bg-green-100 text-green-800';
      case 'قيد المعالجة':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  // Define columns for DataTable
  const columns: TableColumn<DistrictRecord>[] = [
    {
      name: 'رقم المحضر',
      selector: row => row.number,
      sortable: true,
    },
    {
      name: 'تاريخ المحضر',
      selector: row => row.date,
      sortable: true,
    },
    {
      name: 'الموضوع',
      selector: row => row.subject,
      sortable: true,
      wrap: true,
      cell: row => (
        <div className="truncate max-w-xs" title={row.subject}>
          {row.subject}
        </div>
      ),
    },
    {
      name: 'عدد المستفيدين',
      selector: row => row.beneficiaries.length,
      sortable: true,
      center: true,
    },
    {
      name: 'الحالة',
      selector: row => row.status || 'جديد',
      sortable: true,
      cell: row => (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(row.status)}`}>
          {row.status || 'جديد'}
        </span>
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
        <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">جميع الحالات</option>
          <option value="جديد">جديد</option>
          <option value="قيد المعالجة">قيد المعالجة</option>
          <option value="مكتمل">مكتمل</option>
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
        <h1 className="text-2xl font-bold text-gray-800 mb-2">الدائرة</h1>
        <p className="text-gray-600">إدارة محاضر الدائرة والمستفيدين</p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div className="mb-4 md:mb-0">
          <h2 className="text-lg font-semibold text-gray-800">محاضر الدائرة</h2>
          <p className="text-sm text-gray-600">إدارة محاضر اجتماعات لجنة الدائرة</p>
        </div>
        
        <button 
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={16} />
          <span>إضافة محضر جديد</span>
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
        title="سجلات محاضر الدائرة"
        loading={isLoading}
        pagination
        searchable
        searchPlaceholder="بحث عن محضر..."
        searchField={["number", "subject"]}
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
                {showEditModal ? 'تعديل محضر الدائرة' : 'إضافة محضر دائرة جديد'}
              </h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setShowAddForm(false);
                  setShowEditModal(false);
                  setError('');
                }}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={showEditModal ? handleUpdate : handleSubmit} className="p-6 max-h-[80vh] overflow-y-auto">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
                  <AlertTriangle size={18} />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {/* Record Information */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات المحضر</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم المحضر <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="number"
                      value={newRecord.number}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل رقم المحضر"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تاريخ المحضر <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={newRecord.date}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      موضوع المحضر <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="subject"
                      value={newRecord.subject}
                      onChange={handleInputChange}
                      rows={3}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل موضوع المحضر"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      حالة المحضر
                    </label>
                    <select
                      name="status"
                      value={newRecord.status}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="جديد">جديد</option>
                      <option value="قيد المعالجة">قيد المعالجة</option>
                      <option value="مكتمل">مكتمل</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ملاحظات
                    </label>
                    <textarea
                      name="notes"
                      value={newRecord.notes}
                      onChange={handleInputChange}
                      rows={3}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل ملاحظات إضافية"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      نسخة من المحضر
                    </label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <Upload size={24} className="mx-auto text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label htmlFor="record-file" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                            <span>اختر ملف</span>
                            <input
                              id="record-file"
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

              {/* Beneficiaries Section */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">المستفيدين</h3>
                  <button
                    type="button"
                    className="flex items-center gap-2 bg-secondary-600 text-white px-3 py-1 rounded-md hover:bg-secondary-700 transition-colors"
                    onClick={() => {
                      setCurrentBeneficiary({
                        nationalId: '',
                        firstName: '',
                        lastName: '',
                        birthDate: '',
                        birthPlace: '',
                        residencePlace: '',
                        fatherName: '',
                        motherName: '',
                        motherLastName: '',
                        maritalStatus: 'اعزب',
                        status: 'قيد المعالجة'
                      });
                      setEditingBeneficiaryIndex(null);
                      setShowBeneficiaryForm(true);
                    }}
                  >
                    <Plus size={16} />
                    <span>إضافة مستفيد</span>
                  </button>
                </div>

                {newRecord.beneficiaries.length > 0 ? (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-100">
                        <tr>
                          <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            الاسم
                          </th>
                          <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            رقم التعريف
                          </th>
                          <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            الحالة الاجتماعية
                          </th>
                          <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            حالة المعالجة
                          </th>
                          <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            الإجراءات
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {newRecord.beneficiaries.map((beneficiary, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                              {beneficiary.firstName} {beneficiary.lastName}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                              {beneficiary.nationalId}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                              {beneficiary.maritalStatus === 'متزوج' ? 'متزوج' : 'اعزب'}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                beneficiary.status === 'معالج' 
                                  ? 'bg-green-100 text-green-800' 
                                  : beneficiary.status === 'مرفوض'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {beneficiary.status || 'قيد المعالجة'}
                              </span>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => editBeneficiary(index)}
                                  className="text-yellow-600 hover:text-yellow-900"
                                  title="تعديل"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeBeneficiary(index)}
                                  className="text-red-600 hover:text-red-900"
                                  title="حذف"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="bg-gray-50 p-8 rounded-lg text-center text-gray-500">
                    لا يوجد مستفيدين حتى الآن. انقر على "إضافة مستفيد" لإضافة مستفيد جديد.
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  onClick={() => {
                    setShowAddForm(false);
                    setShowEditModal(false);
                    setError('');
                  }}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={loading}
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
      )}

      {/* Beneficiary Form Modal */}
      {showBeneficiaryForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-secondary-50 p-4 border-b border-secondary-100">
              <h2 className="text-xl font-bold text-gray-800">
                {editingBeneficiaryIndex !== null ? 'تعديل مستفيد' : 'إضافة مستفيد جديد'}
              </h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowBeneficiaryForm(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
                  <AlertTriangle size={18} />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات المستفيد</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم التعريف الوطني <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="nationalId"
                      value={currentBeneficiary.nationalId}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل رقم التعريف الوطني"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الاسم <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={currentBeneficiary.firstName}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل الاسم"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      اللقب <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={currentBeneficiary.lastName}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل اللقب"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تاريخ الميلاد <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="birthDate"
                      value={currentBeneficiary.birthDate}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      مكان الميلاد <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="birthPlace"
                      value={currentBeneficiary.birthPlace}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل مكان الميلاد"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      مكان الإقامة <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="residencePlace"
                      value={currentBeneficiary.residencePlace}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل مكان الإقامة"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      اسم الأب <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="fatherName"
                      value={currentBeneficiary.fatherName}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل اسم الأب"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      اسم الأم <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="motherName"
                      value={currentBeneficiary.motherName}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل اسم الأم"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      لقب الأم <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="motherLastName"
                      value={currentBeneficiary.motherLastName}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل لقب الأم"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الحالة الاجتماعية <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="maritalStatus"
                      value={currentBeneficiary.maritalStatus}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      required
                    >
                      <option value="اعزب">اعزب</option>
                      <option value="متزوج">متزوج</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      حالة المعالجة
                    </label>
                    <select
                      name="status"
                      value={currentBeneficiary.status}
                      onChange={handleBeneficiaryInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                    >
                      <option value="قيد المعالجة">قيد المعالجة</option>
                      <option value="معالج">معالج</option>
                      <option value="مرفوض">مرفوض</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ملاحظات
                    </label>
                    <textarea
                      name="notes"
                      value={currentBeneficiary.notes || ''}
                      onChange={handleBeneficiaryInputChange}
                      rows={3}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                      placeholder="أدخل ملاحظات إضافية"
                    />
                  </div>
                </div>
              </div>

              {/* Spouse Information (if married) */}
              {currentBeneficiary.maritalStatus === 'متزوج' && (
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات الزوج/الزوجة</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        رقم التعريف الوطني <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="nationalId"
                        value={currentBeneficiary.spouse?.nationalId || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        placeholder="أدخل رقم التعريف الوطني"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        الاسم <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={currentBeneficiary.spouse?.firstName || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        placeholder="أدخل الاسم"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        اللقب <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={currentBeneficiary.spouse?.lastName || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        placeholder="أدخل اللقب"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        تاريخ الميلاد <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="birthDate"
                        value={currentBeneficiary.spouse?.birthDate || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        مكان الميلاد <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="birthPlace"
                        value={currentBeneficiary.spouse?.birthPlace || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        placeholder="أدخل مكان الميلاد"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        مكان الإقامة <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="residencePlace"
                        value={currentBeneficiary.spouse?.residencePlace || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        placeholder="أدخل مكان الإقامة"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        اسم الأب <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="fatherName"
                        value={currentBeneficiary.spouse?.fatherName || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        placeholder="أدخل اسم الأب"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        اسم الأم <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="motherName"
                        value={currentBeneficiary.spouse?.motherName || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        placeholder="أدخل اسم الأم"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        لقب الأم <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="motherLastName"
                        value={currentBeneficiary.spouse?.motherLastName || ''}
                        onChange={handleSpouseInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-secondary-500 focus:border-secondary-500"
                        placeholder="أدخل لقب الأم"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  onClick={() => setShowBeneficiaryForm(false)}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={addBeneficiary}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-secondary-600 rounded-md hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-500"
                >
                  {editingBeneficiaryIndex !== null ? (
                    <>
                      <Check size={16} />
                      <span>تحديث المستفيد</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      <span>إضافة المستفيد</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-blue-50 p-4 border-b border-blue-100">
              <h2 className="text-xl font-bold text-gray-800">تفاصيل محضر الدائرة</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowViewModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات المحضر</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-500">رقم المحضر</p>
                    <p className="font-medium">{selectedRecord.number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">تاريخ المحضر</p>
                    <p className="font-medium">{selectedRecord.date}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">موضوع المحضر</p>
                    <p className="font-medium">{selectedRecord.subject}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">حالة المحضر</p>
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(selectedRecord.status)}`}>
                      {selectedRecord.status || 'جديد'}
                    </span>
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

              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">المستفيدين</h3>
                {selectedRecord.beneficiaries.length > 0 ? (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              الاسم
                            </th>
                            <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              رقم التعريف
                            </th>
                            <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              تاريخ الميلاد
                            </th>
                            <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              الحالة الاجتماعية
                            </th>
                            <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              حالة المعالجة
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {selectedRecord.beneficiaries.map((beneficiary, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                {beneficiary.firstName} {beneficiary.lastName}
                              </td>
                              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                {beneficiary.nationalId}
                              </td>
                              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                {beneficiary.birthDate}
                              </td>
                              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                  {beneficiary.maritalStatus === 'متزوج' ? (
                                    <>
                                      <span>متزوج</span>
                                      {beneficiary.spouse && (
                                        <span className="text-xs text-primary-600 cursor-pointer" title={`${beneficiary.spouse.firstName} ${beneficiary.spouse.lastName}`}>
                                          <User size={14} />
                                        </span>
                                      )}
                                    </>
                                  ) : (
                                    'اعزب'
                                  )}
                                </div>
                              </td>
                              <td className="px-3 py-2 whitespace-nowrap">
                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  beneficiary.status === 'معالج' 
                                    ? 'bg-green-100 text-green-800' 
                                    : beneficiary.status === 'مرفوض'
                                      ? 'bg-red-100 text-red-800'
                                      : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {beneficiary.status || 'قيد المعالجة'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 p-8 rounded-lg text-center text-gray-500">
                    لا يوجد مستفيدين مرتبطين بهذا المحضر.
                  </div>
                )}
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
                <h3 className="text-lg font-semibold">هل أنت متأكد من حذف هذا المحضر؟</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                سيتم حذف محضر الدائرة رقم "{selectedRecord.number}" وجميع المستفيدين المرتبطين به. هذا الإجراء لا يمكن التراجع عنه.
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
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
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

export default District;