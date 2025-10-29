import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Calendar, FileText, Eye, AlertTriangle, Check, Upload, Filter, ChevronDown, ChevronUp, MapPin, User, Users, FileCheck } from 'lucide-react';
import { Beneficiary, AgriculturalArea } from '../../types';
import { beneficiariesAPI, areasAPI, districtAPI } from '../../services/api';
import DataTable from '../../components/DataTable';
import { TableColumn } from 'react-data-table-component';

const Beneficiaries: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<Beneficiary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [areas, setAreas] = useState<AgriculturalArea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    areaId: '',
    decisionType: '',
    status: '',
    fromDate: '',
    toDate: ''
  });
  
  // District record search state
  const [showDistrictSearch, setShowDistrictSearch] = useState(false);
  const [districtSearchParams, setDistrictSearchParams] = useState({
    recordNumber: '',
    recordDate: ''
  });
  const [districtBeneficiaries, setDistrictBeneficiaries] = useState<any[]>([]);
  const [selectedDistrictBeneficiary, setSelectedDistrictBeneficiary] = useState<any | null>(null);
  
  // New beneficiary state
  const [newBeneficiary, setNewBeneficiary] = useState<Partial<Beneficiary>>({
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
    phone: '',
    email: '',
    occupation: '',
    educationLevel: '',
    decisionNumber: '',
    decisionDate: '',
    decisionType: 'امتياز فلاحي',
    decisionSubject: '',
    areaName: '',
    areaSize: 0,
    plotNumber: '',
    plotArea: 0,
    status: 'نشط',
    meetingRecordNumber: '',
    meetingRecordDate: '',
    googleMapsUrl: '',
    spouse: {
      nationalId: '',
      firstName: '',
      lastName: '',
      birthDate: '',
      birthPlace: '',
      residencePlace: '',
      fatherName: '',
      motherName: '',
      motherLastName: ''
    }
  });

  // Load data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch beneficiaries and areas in parallel
        const [beneficiariesResponse, areasResponse] = await Promise.all([
          beneficiariesAPI.getBeneficiaries(),
          areasAPI.getAreas()
        ]);
        
        if (beneficiariesResponse.success) {
          setBeneficiaries(beneficiariesResponse.data);
        } else {
          setError('فشل في جلب بيانات المستفيدين');
        }
        
        if (areasResponse.success) {
          setAreas(areasResponse.data);
        } else {
          setError('فشل في جلب بيانات المحيطات');
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('حدث خطأ أثناء جلب البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Handle nested spouse properties
    if (name.startsWith('spouse.')) {
      const spouseField = name.split('.')[1];
      setNewBeneficiary(prev => ({
        ...prev,
        spouse: {
          ...prev.spouse!,
          [spouseField]: value
        }
      }));
    } else {
      setNewBeneficiary(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      areaId: '',
      decisionType: '',
      status: '',
      fromDate: '',
      toDate: ''
    });
    setSearchTerm('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fieldName = e.target.name;
      setNewBeneficiary(prev => ({
        ...prev,
        [fieldName]: e.target.files![0]
      }));
    }
  };

  const handleAreaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const areaId = e.target.value;
    const selectedArea = areas.find(area => area.id === areaId);
    
    if (selectedArea) {
      setNewBeneficiary(prev => ({
        ...prev,
        areaName: selectedArea.name,
        areaSize: selectedArea.size
      }));
    }
  };

  // Search for beneficiaries from district records
  const searchDistrictBeneficiaries = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const response = await districtAPI.searchBeneficiaries(districtSearchParams);
      
      if (response.success) {
        setDistrictBeneficiaries(response.data);
        if (response.data.length === 0) {
          setError('لم يتم العثور على مستفيدين في محضر الدائرة المحدد');
        } else {
          setSuccess(`تم العثور على ${response.data.length} مستفيد في محضر الدائرة`);
        }
      } else {
        setError(response.message || 'فشل في البحث عن المستفيدين');
        setDistrictBeneficiaries([]);
      }
    } catch (err) {
      console.error('Error searching district beneficiaries:', err);
      setError('حدث خطأ أثناء البحث عن المستفيدين');
      setDistrictBeneficiaries([]);
    } finally {
      setLoading(false);
    }
  };

  // Select a beneficiary from district records
  const selectDistrictBeneficiary = (beneficiary: any) => {
    setSelectedDistrictBeneficiary(beneficiary);
    
    // Populate the new beneficiary form with the selected beneficiary's data
    setNewBeneficiary(prev => ({
      ...prev,
      nationalId: beneficiary.nationalId || '',
      firstName: beneficiary.firstName || '',
      lastName: beneficiary.lastName || '',
      birthDate: beneficiary.birthDate || '',
      birthPlace: beneficiary.birthPlace || '',
      residencePlace: beneficiary.residencePlace || '',
      fatherName: beneficiary.fatherName || '',
      motherName: beneficiary.motherName || '',
      motherLastName: beneficiary.motherLastName || '',
      maritalStatus: beneficiary.maritalStatus || 'اعزب',
      meetingRecordNumber: districtSearchParams.recordNumber,
      meetingRecordDate: districtSearchParams.recordDate,
      // Keep other fields as they were
      spouse: beneficiary.maritalStatus === 'متزوج' && beneficiary.spouse ? {
        nationalId: beneficiary.spouse.nationalId || '',
        firstName: beneficiary.spouse.firstName || '',
        lastName: beneficiary.spouse.lastName || '',
        birthDate: beneficiary.spouse.birthDate || '',
        birthPlace: beneficiary.spouse.birthPlace || '',
        residencePlace: beneficiary.spouse.residencePlace || '',
        fatherName: beneficiary.spouse.fatherName || '',
        motherName: beneficiary.spouse.motherName || '',
        motherLastName: beneficiary.spouse.motherLastName || ''
      } : prev.spouse
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      // Create FormData for file uploads
      const formData = new FormData();
      
      // Add all text fields to formData
      Object.entries(newBeneficiary).forEach(([key, value]) => {
        if (key !== 'spouse' && key !== 'decisionFile' && key !== 'meetingRecordFile' && value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });
      
      // Add spouse data if marital status is 'متزوج'
      if (newBeneficiary.maritalStatus === 'متزوج' && newBeneficiary.spouse) {
        formData.append('spouse', JSON.stringify(newBeneficiary.spouse));
      }
      
      // Add files if they exist
      if (newBeneficiary.decisionFile) {
        formData.append('decisionFile', newBeneficiary.decisionFile);
      }
      
      if (newBeneficiary.meetingRecordFile) {
        formData.append('meetingRecordFile', newBeneficiary.meetingRecordFile);
      }
      
      const response = await beneficiariesAPI.createBeneficiary(formData);
      
      if (response.success) {
        // Add the new beneficiary to the state
        setBeneficiaries(prev => [response.data, ...prev]);
        
        // Reset form and close modal
        setNewBeneficiary({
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
          phone: '',
          email: '',
          occupation: '',
          educationLevel: '',
          decisionNumber: '',
          decisionDate: '',
          decisionType: 'امتياز فلاحي',
          decisionSubject: '',
          areaName: '',
          areaSize: 0,
          plotNumber: '',
          plotArea: 0,
          status: 'نشط',
          meetingRecordNumber: '',
          meetingRecordDate: '',
          googleMapsUrl: '',
          spouse: {
            nationalId: '',
            firstName: '',
            lastName: '',
            birthDate: '',
            birthPlace: '',
            residencePlace: '',
            fatherName: '',
            motherName: '',
            motherLastName: ''
          }
        });
        setSelectedDistrictBeneficiary(null);
        setDistrictBeneficiaries([]);
        setShowDistrictSearch(false);
        setShowAddForm(false);
        setSuccess('تم إضافة المستفيد بنجاح');
      } else {
        setError(response.message || 'فشل في إضافة المستفيد');
      }
    } catch (err) {
      console.error('Error creating beneficiary:', err);
      setError('حدث خطأ أثناء إضافة المستفيد');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setShowViewModal(true);
  };

  const handleEdit = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    
    // Populate the form with the selected beneficiary's data
    setNewBeneficiary({
      nationalId: beneficiary.nationalId || '',
      firstName: beneficiary.firstName || '',
      lastName: beneficiary.lastName || '',
      birthDate: beneficiary.birthDate || '',
      birthPlace: beneficiary.birthPlace || '',
      residencePlace: beneficiary.residencePlace || '',
      fatherName: beneficiary.fatherName || '',
      motherName: beneficiary.motherName || '',
      motherLastName: beneficiary.motherLastName || '',
      maritalStatus: beneficiary.maritalStatus || 'اعزب',
      phone: beneficiary.phone || '',
      email: beneficiary.email || '',
      occupation: beneficiary.occupation || '',
      educationLevel: beneficiary.educationLevel || '',
      decisionNumber: beneficiary.decision?.number || '',
      decisionDate: beneficiary.decision?.date || '',
      decisionType: beneficiary.decision?.type || 'امتياز فلاحي',
      decisionSubject: beneficiary.decision?.subject || '',
      areaName: beneficiary.area?.name || '',
      areaSize: beneficiary.area?.size || 0,
      plotNumber: beneficiary.plotNumber || '',
      plotArea: beneficiary.plotArea || 0,
      status: beneficiary.status || 'نشط',
      googleMapsUrl: beneficiary.googleMapsUrl || '',
      spouse: beneficiary.spouse ? {
        nationalId: beneficiary.spouse.nationalId || '',
        firstName: beneficiary.spouse.firstName || '',
        lastName: beneficiary.spouse.lastName || '',
        birthDate: beneficiary.spouse.birthDate || '',
        birthPlace: beneficiary.spouse.birthPlace || '',
        residencePlace: beneficiary.spouse.residencePlace || '',
        fatherName: beneficiary.spouse.fatherName || '',
        motherName: beneficiary.spouse.motherName || '',
        motherLastName: beneficiary.spouse.motherLastName || ''
      } : {
        nationalId: '',
        firstName: '',
        lastName: '',
        birthDate: '',
        birthPlace: '',
        residencePlace: '',
        fatherName: '',
        motherName: '',
        motherLastName: ''
      }
    });
    
    setShowEditModal(true);
  };

  const handleDelete = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedBeneficiary) return;
    
    try {
      setLoading(true);
      
      const response = await beneficiariesAPI.deleteBeneficiary(selectedBeneficiary.id);
      
      if (response.success) {
        // Remove the beneficiary from the state
        setBeneficiaries(prev => prev.filter(b => b.id !== selectedBeneficiary.id));
        
        // Close modal
        setShowDeleteModal(false);
        setSelectedBeneficiary(null);
        setSuccess('تم حذف المستفيد بنجاح');
      } else {
        setError(response.message || 'فشل في حذف المستفيد');
      }
    } catch (err) {
      console.error('Error deleting beneficiary:', err);
      setError('حدث خطأ أثناء حذف المستفيد');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBeneficiary) return;
    
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      // Create FormData for file uploads
      const formData = new FormData();
      
      // Add all text fields to formData
      Object.entries(newBeneficiary).forEach(([key, value]) => {
        if (key !== 'spouse' && key !== 'decisionFile' && key !== 'meetingRecordFile' && value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });
      
      // Add spouse data if marital status is 'متزوج'
      if (newBeneficiary.maritalStatus === 'متزوج' && newBeneficiary.spouse) {
        formData.append('spouse', JSON.stringify(newBeneficiary.spouse));
      }
      
      // Add files if they exist
      if (newBeneficiary.decisionFile) {
        formData.append('decisionFile', newBeneficiary.decisionFile);
      }
      
      if (newBeneficiary.meetingRecordFile) {
        formData.append('meetingRecordFile', newBeneficiary.meetingRecordFile);
      }
      
      const response = await beneficiariesAPI.updateBeneficiary(selectedBeneficiary.id, formData);
      
      if (response.success) {
        // Update the beneficiary in the state
        setBeneficiaries(prev => 
          prev.map(b => b.id === selectedBeneficiary.id ? response.data : b)
        );
        
        // Close modal
        setShowEditModal(false);
        setSelectedBeneficiary(null);
        setSuccess('تم تحديث المستفيد بنجاح');
      } else {
        setError(response.message || 'فشل في تحديث المستفيد');
      }
    } catch (err) {
      console.error('Error updating beneficiary:', err);
      setError('حدث خطأ أثناء تحديث المستفيد');
    } finally {
      setLoading(false);
    }
  };

  // Filter beneficiaries based on search term and filters
  const filteredBeneficiaries = beneficiaries.filter(beneficiary => {
    // Search term filter
    const matchesSearch = 
      beneficiary.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      beneficiary.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (beneficiary.nationalId && beneficiary.nationalId.includes(searchTerm)) ||
      (beneficiary.decision?.number && beneficiary.decision.number.includes(searchTerm));
    
    // Area filter
    const matchesArea = !filters.areaId || 
      (beneficiary.area?.id && beneficiary.area.id === filters.areaId);
    
    // Decision type filter
    const matchesDecisionType = !filters.decisionType || 
      (beneficiary.decision?.type && beneficiary.decision.type === filters.decisionType);
    
    // Status filter
    const matchesStatus = !filters.status || 
      (beneficiary.status && beneficiary.status === filters.status);
    
    // Date range filter
    let matchesDateRange = true;
    if (beneficiary.decision?.date) {
      const decisionDate = new Date(beneficiary.decision.date);
      if (filters.fromDate) {
        matchesDateRange = matchesDateRange && decisionDate >= new Date(filters.fromDate);
      }
      if (filters.toDate) {
        matchesDateRange = matchesDateRange && decisionDate <= new Date(filters.toDate);
      }
    }
    
    return matchesSearch && matchesArea && matchesDecisionType && matchesStatus && matchesDateRange;
  });

  // Define columns for DataTable
  const columns: TableColumn<Beneficiary>[] = [
    {
      name: '#',
      selector: (row, index) => index + 1,
      sortable: true,
      width: '60px',
    },
    {
      name: 'المستفيد',
      selector: row => `${row.firstName} ${row.lastName}`,
      sortable: true,
      cell: row => (
        <div className="flex items-center py-2">
          <div className="flex-shrink-0 h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
            <User size={16} className="text-primary-600" />
          </div>
          <div className="mr-4">
            <div className="text-sm font-medium text-gray-900">{row.firstName} {row.lastName}</div>
            <div className="text-xs text-gray-500">{row.nationalId}</div>
          </div>
        </div>
      ),
    },
    {
      name: 'موضوع القرار',
      selector: row => row.decision?.subject || '',
      sortable: true,
      cell: row => (
        <div className="text-sm text-gray-700">
          {row.decision?.subject || `منح ${row.decision?.type || 'امتياز فلاحي'} للسيد ${row.firstName} ${row.lastName}`}
        </div>
      ),
    },
    {
      name: 'المحيط',
      selector: row => row.area?.name || '',
      sortable: true,
    },
    {
      name: 'رقم القرار',
      selector: row => row.decision?.number || '',
      sortable: true,
    },
    {
      name: 'تاريخ القرار',
      selector: row => row.decision?.date || '',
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
          {row.googleMapsUrl && (
            <a 
              href={row.googleMapsUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-900"
              title="عرض على خرائط جوجل"
            >
              <MapPin size={16} />
            </a>
          )}
        </div>
      ),
      button: true,
      width: '150px',
    },
  ];

  // Filter component for DataTable
  const FilterComponent = (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">المحيط</label>
        <select
          name="areaId"
          value={filters.areaId}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">جميع المحيطات</option>
          {areas.map(area => (
            <option key={area.id} value={area.id}>{area.name}</option>
          ))}
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">نوع القرار</label>
        <select
          name="decisionType"
          value={filters.decisionType}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">جميع الأنواع</option>
          <option value="امتياز فلاحي">امتياز فلاحي</option>
          <option value="حيازة على الملكية العقارية">حيازة على الملكية العقارية</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">جميع الحالات</option>
          <option value="نشط">نشط</option>
          <option value="معلق">معلق</option>
          <option value="ملغى">ملغى</option>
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
      
      <div className="flex items-end">
        <button
          type="button"
          onClick={resetFilters}
          className="w-full p-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
        >
          إعادة ضبط التصفية
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{success}</span>
          <span className="absolute top-0 bottom-0 left-0 px-4 py-3" onClick={() => setSuccess('')}>
            <X size={16} className="fill-current h-6 w-6 text-green-500" />
          </span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
          <span className="absolute top-0 bottom-0 left-0 px-4 py-3" onClick={() => setError('')}>
            <X size={16} className="fill-current h-6 w-6 text-red-500" />
          </span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div className="mb-4 md:mb-0">
          <h2 className="text-lg font-semibold text-gray-800">المستفيدين</h2>
          <p className="text-sm text-gray-600">إدارة المستفيدين من المحيطات الفلاحية</p>
        </div>
        
        <button 
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={16} />
          <span>إضافة مستفيد جديد</span>
        </button>
      </div>

      {/* DataTable Component */}
      <DataTable
        columns={columns}
        data={filteredBeneficiaries}
        title="سجلات المستفيدين"
        loading={isLoading}
        pagination
        searchable
        searchPlaceholder="بحث عن مستفيد..."
        searchField={["firstName", "lastName", "nationalId", "decision.number"]}
        filterComponent={FilterComponent}
        paginationPerPage={10}
        paginationRowsPerPageOptions={[10, 25, 50, 100]}
        onRowClicked={handleView}
      />

      {/* Add/Edit Form Modal */}
      {(showAddForm || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl overflow-hidden">
            <div className={`flex items-center justify-between ${showEditModal ? 'bg-yellow-50' : 'bg-primary-50'} p-4 border-b ${showEditModal ? 'border-yellow-100' : 'border-primary-100'}`}>
              <h2 className="text-xl font-bold text-gray-800">
                {showEditModal ? 'تعديل المستفيد' : 'إضافة مستفيد جديد'}
              </h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setShowAddForm(false);
                  setShowEditModal(false);
                  setShowDistrictSearch(false);
                  setSelectedDistrictBeneficiary(null);
                  setDistrictBeneficiaries([]);
                  setError('');
                }}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={showEditModal ? handleUpdate : handleSubmit} className="p-6 overflow-y-auto max-h-[80vh]">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
                  <AlertTriangle size={18} />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {/* District Record Search Section */}
              {!showEditModal && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">البحث عن المستفيد من محضر الدائرة</h3>
                    <button
                      type="button"
                      onClick={() => setShowDistrictSearch(!showDistrictSearch)}
                      className="flex items-center gap-2 text-primary-600 hover:text-primary-800"
                    >
                      {showDistrictSearch ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      <span>{showDistrictSearch ? 'إخفاء البحث' : 'عرض البحث'}</span>
                    </button>
                  </div>
                  
                  {showDistrictSearch && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            رقم محضر الدائرة
                          </label>
                          <input
                            type="text"
                            value={districtSearchParams.recordNumber}
                            onChange={(e) => setDistrictSearchParams(prev => ({ ...prev, recordNumber: e.target.value }))}
                            className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                            placeholder="أدخل رقم محضر الدائرة"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            تاريخ محضر الدائرة
                          </label>
                          <input
                            type="date"
                            value={districtSearchParams.recordDate}
                            onChange={(e) => setDistrictSearchParams(prev => ({ ...prev, recordDate: e.target.value }))}
                            className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-end mb-4">
                        <button
                          type="button"
                          onClick={searchDistrictBeneficiaries}
                          disabled={!districtSearchParams.recordNumber || !districtSearchParams.recordDate || loading}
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
                      
                      {districtBeneficiaries.length > 0 && (
                        <div className="mb-4">
                          <h4 className="text-md font-medium text-gray-800 mb-2">المستفيدون من محضر الدائرة</h4>
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    الاسم واللقب
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    رقم التعريف الوطني
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    تاريخ الميلاد
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    الحالة
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    الإجراءات
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {districtBeneficiaries.map((beneficiary) => (
                                  <tr 
                                    key={beneficiary.id} 
                                    className={`hover:bg-gray-50 ${selectedDistrictBeneficiary?.id === beneficiary.id ? 'bg-primary-50' : ''}`}
                                  >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="text-sm font-medium text-gray-900">
                                        {beneficiary.firstName} {beneficiary.lastName}
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {beneficiary.nationalId}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {beneficiary.birthDate}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        beneficiary.status === 'معالج' ? 'bg-green-100 text-green-800' : 
                                        beneficiary.status === 'مرفوض' ? 'bg-red-100 text-red-800' : 
                                        'bg-yellow-100 text-yellow-800'
                                      }`}>
                                        {beneficiary.status}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                      <button
                                        type="button"
                                        onClick={() => selectDistrictBeneficiary(beneficiary)}
                                        className="text-primary-600 hover:text-primary-900"
                                      >
                                        اختيار
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Beneficiary Information */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">المعلومات الشخصية</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم التعريف الوطني
                    </label>
                    <input
                      type="text"
                      name="nationalId"
                      value={newBeneficiary.nationalId}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل رقم التعريف الوطني"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الاسم
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={newBeneficiary.firstName}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل الاسم"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      اللقب
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={newBeneficiary.lastName}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل اللقب"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تاريخ الميلاد
                    </label>
                    <input
                      type="date"
                      name="birthDate"
                      value={newBeneficiary.birthDate}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      مكان الميلاد
                    </label>
                    <input
                      type="text"
                      name="birthPlace"
                      value={newBeneficiary.birthPlace}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل مكان الميلاد"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      مكان الإقامة
                    </label>
                    <input
                      type="text"
                      name="residencePlace"
                      value={newBeneficiary.residencePlace}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل مكان الإقامة"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      اسم الأب
                    </label>
                    <input
                      type="text"
                      name="fatherName"
                      value={newBeneficiary.fatherName}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل اسم الأب"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      اسم الأم
                    </label>
                    <input
                      type="text"
                      name="motherName"
                      value={newBeneficiary.motherName}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل اسم الأم"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      لقب الأم
                    </label>
                    <input
                      type="text"
                      name="motherLastName"
                      value={newBeneficiary.motherLastName}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل لقب الأم"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الحالة العائلية
                    </label>
                    <select
                      name="maritalStatus"
                      value={newBeneficiary.maritalStatus}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      required
                    >
                      <option value="اعزب">اعزب</option>
                      <option value="متزوج">متزوج</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم الهاتف
                    </label>
                    <input
                      type="text"
                      name="phone"
                      value={newBeneficiary.phone}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل رقم الهاتف"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      البريد الإلكتروني
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={newBeneficiary.email}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل البريد الإلكتروني"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      المهنة
                    </label>
                    <input
                      type="text"
                      name="occupation"
                      value={newBeneficiary.occupation}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل المهنة"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      المستوى التعليمي
                    </label>
                    <select
                      name="educationLevel"
                      value={newBeneficiary.educationLevel}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="">اختر المستوى التعليمي</option>
                      <option value="ابتدائي">ابتدائي</option>
                      <option value="متوسط">متوسط</option>
                      <option value="ثانوي">ثانوي</option>
                      <option value="جامعي">جامعي</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الحالة
                    </label>
                    <select
                      name="status"
                      value={newBeneficiary.status}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      required
                    >
                      <option value="نشط">نشط</option>
                      <option value="معلق">معلق</option>
                      <option value="ملغى">ملغى</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Spouse Information (if married) */}
              {newBeneficiary.maritalStatus === 'متزوج' && (
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات الزوج/الزوجة</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        رقم التعريف الوطني
                      </label>
                      <input
                        type="text"
                        name="spouse.nationalId"
                        value={newBeneficiary.spouse?.nationalId}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        placeholder="أدخل رقم التعريف الوطني"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        الاسم
                      </label>
                      <input
                        type="text"
                        name="spouse.firstName"
                        value={newBeneficiary.spouse?.firstName}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        placeholder="أدخل الاسم"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        اللقب
                      </label>
                      <input
                        type="text"
                        name="spouse.lastName"
                        value={newBeneficiary.spouse?.lastName}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        placeholder="أدخل اللقب"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        تاريخ الميلاد
                      </label>
                      <input
                        type="date"
                        name="spouse.birthDate"
                        value={newBeneficiary.spouse?.birthDate}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        مكان الميلاد
                      </label>
                      <input
                        type="text"
                        name="spouse.birthPlace"
                        value={newBeneficiary.spouse?.birthPlace}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        placeholder="أدخل مكان الميلاد"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        مكان الإقامة
                      </label>
                      <input
                        type="text"
                        name="spouse.residencePlace"
                        value={newBeneficiary.spouse?.residencePlace}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        placeholder="أدخل مكان الإقامة"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        اسم الأب
                      </label>
                      <input
                        type="text"
                        name="spouse.fatherName"
                        value={newBeneficiary.spouse?.fatherName}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        placeholder="أدخل اسم الأب"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        اسم الأم
                      </label>
                      <input
                        type="text"
                        name="spouse.motherName"
                        value={newBeneficiary.spouse?.motherName}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        placeholder="أدخل اسم الأم"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        لقب الأم
                      </label>
                      <input
                        type="text"
                        name="spouse.motherLastName"
                        value={newBeneficiary.spouse?.motherLastName}
                        onChange={handleInputChange}
                        className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                        placeholder="أدخل لقب الأم"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Decision Information */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات القرار</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم القرار
                    </label>
                    <input
                      type="text"
                      name="decisionNumber"
                      value={newBeneficiary.decisionNumber}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل رقم القرار"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تاريخ القرار
                    </label>
                    <input
                      type="date"
                      name="decisionDate"
                      value={newBeneficiary.decisionDate}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      نوع القرار
                    </label>
                    <select
                      name="decisionType"
                      value={newBeneficiary.decisionType}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      required
                    >
                      <option value="امتياز فلاحي">امتياز فلاحي</option>
                      <option value="حيازة على الملكية العقارية">حيازة على الملكية العقارية</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      موضوع القرار
                    </label>
                    <input
                      type="text"
                      name="decisionSubject"
                      value={newBeneficiary.decisionSubject}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل موضوع القرار"
                    />
                  </div>
                  
                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      نسخة من القرار
                    </label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <Upload size={24} className="mx-auto text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label htmlFor="decision-file" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                            <span>اختر ملف</span>
                            <input
                              id="decision-file"
                              name="decisionFile"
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
                        {newBeneficiary.decisionFile && (
                          <p className="text-sm text-primary-600">
                            تم اختيار: {newBeneficiary.decisionFile.name}
                          </p>
                        )}
                        {showEditModal && selectedBeneficiary?.decision?.filePath && !newBeneficiary.decisionFile && (
                          <p className="text-sm text-blue-600">
                            <a href={selectedBeneficiary.decision.filePath} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1">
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

              {/* Area Information */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات المحيط</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      المحيط
                    </label>
                    <select
                      name="areaId"
                      onChange={handleAreaChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      required
                    >
                      <option value="">اختر المحيط</option>
                      {areas.map(area => (
                        <option 
                          key={area.id} 
                          value={area.id}
                          selected={area.name === newBeneficiary.areaName}
                        >
                          {area.name} ({area.type})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم القطعة
                    </label>
                    <input
                      type="text"
                      name="plotNumber"
                      value={newBeneficiary.plotNumber}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل رقم القطعة"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      مساحة القطعة (هكتار)
                    </label>
                    <input
                      type="number"
                      name="plotArea"
                      value={newBeneficiary.plotArea}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل مساحة القطعة"
                      required
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* Meeting Record Information */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">معلومات محضر الاجتماع</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم محضر الاجتماع
                    </label>
                    <input
                      type="text"
                      name="meetingRecordNumber"
                      value={newBeneficiary.meetingRecordNumber}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل رقم محضر الاجتماع"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تاريخ محضر الاجتماع
                    </label>
                    <input
                      type="date"
                      name="meetingRecordDate"
                      value={newBeneficiary.meetingRecordDate}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رابط خرائط جوجل
                    </label>
                    <input
                      type="url"
                      name="googleMapsUrl"
                      value={newBeneficiary.googleMapsUrl}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder="https://maps.google.com/?q=latitude,longitude"
                    />
                  </div>
                  
                  <div className="md:col-span-3">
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
                              name="meetingRecordFile"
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
                        {newBeneficiary.meetingRecordFile && (
                          <p className="text-sm text-primary-600">
                            تم اختيار: {newBeneficiary.meetingRecordFile.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  onClick={() => {
                    setShowAddForm(false);
                    setShowEditModal(false);
                    setShowDistrictSearch(false);
                    setSelectedDistrictBeneficiary(null);
                    setDistrictBeneficiaries([]);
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

      {/* View Modal */}
      {showViewModal && selectedBeneficiary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl overflow-hidden">
            <div className="flex items-center justify-between bg-blue-50 p-4 border-b border-blue-100">
              <h2 className="text-xl font-bold text-gray-800">تفاصيل المستفيد</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowViewModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[80vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Personal Information */}
                <div>
                  <div className="flex items-center mb-4">
                    <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <User size={20} className="text-primary-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mr-3">المعلومات الشخصية</h3>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">الاسم الكامل</p>
                        <p className="font-medium">{selectedBeneficiary.firstName} {selectedBeneficiary.lastName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">رقم التعريف الوطني</p>
                        <p className="font-medium">{selectedBeneficiary.nationalId}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">تاريخ الميلاد</p>
                        <p className="font-medium">{selectedBeneficiary.birthDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">مكان الميلاد</p>
                        <p className="font-medium">{selectedBeneficiary.birthPlace}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">مكان الإقامة</p>
                        <p className="font-medium">{selectedBeneficiary.residencePlace}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">الحالة العائلية</p>
                        <p className="font-medium">{selectedBeneficiary.maritalStatus}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">اسم الأب</p>
                        <p className="font-medium">{selectedBeneficiary.fatherName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">اسم الأم</p>
                        <p className="font-medium">{selectedBeneficiary.motherName} {selectedBeneficiary.motherLastName}</p>
                      </div>
                      {selectedBeneficiary.phone && (
                        <div>
                          <p className="text-sm text-gray-500">رقم الهاتف</p>
                          <p className="font-medium">{selectedBeneficiary.phone}</p>
                        </div>
                      )}
                      {selectedBeneficiary.email && (
                        <div>
                          <p className="text-sm text-gray-500">البريد الإلكتروني</p>
                          <p className="font-medium">{selectedBeneficiary.email}</p>
                        </div>
                      )}
                      {selectedBeneficiary.occupation && (
                        <div>
                          <p className="text-sm text-gray-500">المهنة</p>
                          <p className="font-medium">{selectedBeneficiary.occupation}</p>
                        </div>
                      )}
                      {selectedBeneficiary.educationLevel && (
                        <div>
                          <p className="text-sm text-gray-500">المستوى التعليمي</p>
                          <p className="font-medium">{selectedBeneficiary.educationLevel}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-sm text-gray-500">الحالة</p>
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          selectedBeneficiary.status === 'نشط' ? 'bg-green-100 text-green-800' : 
                          selectedBeneficiary.status === 'ملغى' ? 'bg-red-100 text-red-800' : 
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {selectedBeneficiary.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Spouse Information */}
                  {selectedBeneficiary.maritalStatus === 'متزوج' && selectedBeneficiary.spouse && (
                    <div className="mt-6">
                      <div className="flex items-center mb-4">
                        <div className="h-10 w-10 bg-secondary-100 rounded-full flex items-center justify-center">
                          <Users size={20} className="text-secondary-600" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mr-3">معلومات الزوج/الزوجة</h3>
                      </div>
                      
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-500">الاسم الكامل</p>
                            <p className="font-medium">{selectedBeneficiary.spouse.firstName} {selectedBeneficiary.spouse.lastName}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">رقم التعريف الوطني</p>
                            <p className="font-medium">{selectedBeneficiary.spouse.nationalId}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">تاريخ الميلاد</p>
                            <p className="font-medium">{selectedBeneficiary.spouse.birthDate}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">مكان الميلاد</p>
                            <p className="font-medium">{selectedBeneficiary.spouse.birthPlace}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">مكان الإقامة</p>
                            <p className="font-medium">{selectedBeneficiary.spouse.residencePlace}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">اسم الأب</p>
                            <p className="font-medium">{selectedBeneficiary.spouse.fatherName}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">اسم الأم</p>
                            <p className="font-medium">{selectedBeneficiary.spouse.motherName} {selectedBeneficiary.spouse.motherLastName}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Decision and Area Information */}
                <div>
                  <div className="flex items-center mb-4">
                    <div className="h-10 w-10 bg-accent-100 rounded-full flex items-center justify-center">
                      <FileCheck size={20} className="text-accent-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mr-3">معلومات القرار والمحيط</h3>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg mb-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">رقم القرار</p>
                        <p className="font-medium">{selectedBeneficiary.decision?.number}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">تاريخ القرار</p>
                        <p className="font-medium">{selectedBeneficiary.decision?.date}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">نوع القرار</p>
                        <p className="font-medium">{selectedBeneficiary.decision?.type}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-sm text-gray-500">موضوع القرار</p>
                        <p className="font-medium">{selectedBeneficiary.decision?.subject || `منح ${selectedBeneficiary.decision?.type} للسيد ${selectedBeneficiary.firstName} ${selectedBeneficiary.lastName}`}</p>
                      </div>
                      {selectedBeneficiary.decision?.filePath && (
                        <div className="col-span-2">
                          <p className="text-sm text-gray-500">ملف القرار</p>
                          <a 
                            href={selectedBeneficiary.decision.filePath} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                          >
                            <FileText size={16} />
                            <span>عرض ملف القرار</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg mb-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">اسم المحيط</p>
                        <p className="font-medium">{selectedBeneficiary.area?.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">نوع المحيط</p>
                        <p className="font-medium">{selectedBeneficiary.area?.type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">رقم القطعة</p>
                        <p className="font-medium">{selectedBeneficiary.plotNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">مساحة القطعة (هكتار)</p>
                        <p className="font-medium">{selectedBeneficiary.plotArea}</p>
                      </div>
                      {selectedBeneficiary.googleMapsUrl && (
                        <div className="col-span-2">
                          <p className="text-sm text-gray-500">رابط خرائط جوجل</p>
                          <a 
                            href={selectedBeneficiary.googleMapsUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                          >
                            <MapPin size={16} />
                            <span>عرض على خرائط جوجل</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Records Information */}
                  {selectedBeneficiary.records && (
                    <div>
                      <div className="flex items-center mb-4">
                        <div className="h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <FileText size={20} className="text-purple-600" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mr-3">السجلات المرتبطة</h3>
                      </div>
                      
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="space-y-4">
                          {selectedBeneficiary.records.cc4 && selectedBeneficiary.records.cc4.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">CC4</p>
                              <div className="text-sm text-gray-600">
                                {selectedBeneficiary.records.cc4.map((record, index) => (
                                  <div key={index} className="mb-2">
                                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                      record.status === 'موجب' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                      {record.status}
                                    </span>
                                    {record.status === 'موجب' && (
                                      <span className="mr-2">
                                        رقم: {record.number}, تاريخ: {record.date}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedBeneficiary.records.landRegistry && selectedBeneficiary.records.landRegistry.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">الدفتر العقاري</p>
                              <div className="text-sm text-gray-600">
                                {selectedBeneficiary.records.landRegistry.map((record, index) => (
                                  <div key={index} className="mb-2">
                                    رقم العقد: {record.contractNumber}, تاريخ التسجيل: {record.registrationDate}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedBeneficiary.records.resolutiveContracts && selectedBeneficiary.records.resolutiveContracts.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">عقود إزالة الشرط الفاسخ</p>
                              <div className="text-sm text-gray-600">
                                {selectedBeneficiary.records.resolutiveContracts.map((record, index) => (
                                  <div key={index} className="mb-2">
                                    رقم العقد: {record.contractNumber}, الحالة: {record.status}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedBeneficiary.records.documentVerifications && selectedBeneficiary.records.documentVerifications.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">التحقق من الوثائق</p>
                              <div className="text-sm text-gray-600">
                                {selectedBeneficiary.records.documentVerifications.map((record, index) => (
                                  <div key={index} className="mb-2">
                                    {record.decisionSubject}, تاريخ التحقق: {record.verificationDate}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedBeneficiary.records.decisionModifications && selectedBeneficiary.records.decisionModifications.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">تعديلات القرار</p>
                              <div className="text-sm text-gray-600">
                                {selectedBeneficiary.records.decisionModifications.map((record, index) => (
                                  <div key={index} className="mb-2">
                                    سبب التعديل: {record.modificationReason}, الحالة: {record.status}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedBeneficiary.records.decisionCancellations && selectedBeneficiary.records.decisionCancellations.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-2">إلغاء القرار</p>
                              <div className="text-sm text-gray-600">
                                {selectedBeneficiary.records.decisionCancellations.map((record, index) => (
                                  <div key={index} className="mb-2">
                                    سبب الإلغاء: {record.cancellationReason}, الحالة: {record.status}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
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
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedBeneficiary && (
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
                <h3 className="text-lg font-semibold">هل أنت متأكد من حذف هذا المستفيد؟</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                سيتم حذف المستفيد{' '}
                <span className="font-semibold">
                  {selectedBeneficiary.firstName} {selectedBeneficiary.lastName}
                </span>
                {' '}وجميع البيانات المرتبطة به. هذا الإجراء لا يمكن التراجع عنه.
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

export default Beneficiaries;