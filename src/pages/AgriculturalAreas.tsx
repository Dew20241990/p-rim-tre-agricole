import React, { useState, useEffect } from 'react';
import { Map, Search, Filter, Plus, Edit, Trash2, X, Calendar, MapPin, Tag, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, SlidersHorizontal, ChevronDown, ChevronUp, ExternalLink, Upload } from 'lucide-react';
import { AgriculturalArea } from '../types';
import { areasAPI } from '../services/api';
import DataTable from '../components/DataTable';
import { TableColumn } from 'react-data-table-component';
import KmlMap from '../components/KmlMap';

const AgriculturalAreas: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showKmlModal, setShowKmlModal] = useState(false);
  const [selectedArea, setSelectedArea] = useState<AgriculturalArea | null>(null);
  const [newArea, setNewArea] = useState({
    name: '',
    size: '',
    date: '',
    googleMapsUrl: '',
    type: 'امتياز', // Default value
    description: '',
    totalPlots: '',
    kmlFile: null as File | null
  });
  const [areas, setAreas] = useState<AgriculturalArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering state
  const [filters, setFilters] = useState({
    type: '',
    sizeMin: '',
    sizeMax: '',
    dateFrom: '',
    dateTo: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fetch areas from API
  useEffect(() => {
    const fetchAreas = async () => {
      try {
        setLoading(true);
        const response = await areasAPI.getAreas();
        if (response.success) {
          setAreas(response.data);
        } else {
          setError('فشل في جلب البيانات');
        }
      } catch (err) {
        console.error('Error fetching areas:', err);
        setError('حدث خطأ أثناء جلب البيانات');
      } finally {
        setLoading(false);
      }
    };

    fetchAreas();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewArea(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewArea(prev => ({ ...prev, kmlFile: e.target.files![0] }));
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      type: '',
      sizeMin: '',
      sizeMax: '',
      dateFrom: '',
      dateTo: ''
    });
    setSearchTerm('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', newArea.name);
      formData.append('size', newArea.size);
      formData.append('date', newArea.date);
      formData.append('googleMapsUrl', newArea.googleMapsUrl || '');
      formData.append('type', newArea.type);
      formData.append('description', newArea.description || '');
      
      if (newArea.totalPlots) {
        formData.append('totalPlots', newArea.totalPlots);
      }
      
      if (newArea.kmlFile) {
        formData.append('kmlFile', newArea.kmlFile);
      }
      
      const response = await areasAPI.createArea(formData);
      
      if (response.success) {
        // Add the new area to the state
        setAreas(prev => [...prev, response.data]);
        
        // Reset form and close it
        setNewArea({
          name: '',
          size: '',
          date: '',
          googleMapsUrl: '',
          type: 'امتياز',
          description: '',
          totalPlots: '',
          kmlFile: null
        });
        setShowAddForm(false);
      } else {
        setError(response.message || 'فشل في إضافة المحيط');
      }
    } catch (err) {
      console.error('Error adding area:', err);
      setError('حدث خطأ أثناء إضافة المحيط');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (area: AgriculturalArea) => {
    setSelectedArea(area);
    setNewArea({
      name: area.name,
      size: area.size.toString(),
      date: area.date,
      googleMapsUrl: area.googleMapsUrl || '',
      type: area.type,
      description: area.description || '',
      totalPlots: area.totalPlots ? area.totalPlots.toString() : '',
      kmlFile: null
    });
    setShowEditForm(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArea) return;
    
    try {
      setLoading(true);
      setError('');
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', newArea.name);
      formData.append('size', newArea.size);
      formData.append('date', newArea.date);
      formData.append('googleMapsUrl', newArea.googleMapsUrl || '');
      formData.append('type', newArea.type);
      formData.append('description', newArea.description || '');
      formData.append('status', selectedArea.status || 'متاح');
      
      if (newArea.totalPlots) {
        formData.append('totalPlots', newArea.totalPlots);
      }
      
      if (newArea.kmlFile) {
        formData.append('kmlFile', newArea.kmlFile);
      }
      
      const response = await areasAPI.updateArea(selectedArea.id, formData);
      
      if (response.success) {
        // Update the area in the state
        setAreas(prev => prev.map(area => 
          area.id === selectedArea.id ? response.data : area
        ));
        
        // Reset form and close it
        setNewArea({
          name: '',
          size: '',
          date: '',
          googleMapsUrl: '',
          type: 'امتياز',
          description: '',
          totalPlots: '',
          kmlFile: null
        });
        setSelectedArea(null);
        setShowEditForm(false);
      } else {
        setError(response.message || 'فشل في تحديث المحيط');
      }
    } catch (err) {
      console.error('Error updating area:', err);
      setError('حدث خطأ أثناء تحديث المحيط');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (area: AgriculturalArea) => {
    setSelectedArea(area);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!selectedArea) return;
    
    try {
      setLoading(true);
      setError('');
      
      const response = await areasAPI.deleteArea(selectedArea.id);
      
      if (response.success) {
        // Remove the area from the state
        setAreas(prev => prev.filter(area => area.id !== selectedArea.id));
        
        // Close the confirmation dialog
        setSelectedArea(null);
        setShowDeleteConfirm(false);
      } else {
        setError(response.message || 'فشل في حذف المحيط');
      }
    } catch (err) {
      console.error('Error deleting area:', err);
      setError('حدث خطأ أثناء حذف المحيط');
    } finally {
      setLoading(false);
    }
  };

  const handleKmlConvert = (area: AgriculturalArea) => {
    setSelectedArea(area);
    setShowKmlModal(true);
  };

  const getTypeClass = (type: string) => {
    return type === 'امتياز' 
      ? 'bg-secondary-100 text-secondary-800' 
      : 'bg-purple-100 text-purple-800';
  };

  // Filter areas based on search and filters
  const filteredAreas = areas.filter(area => {
    // Search filter
    const matchesSearch = area.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Advanced filters
    const matchesType = !filters.type || area.type === filters.type;
    const matchesSizeMin = !filters.sizeMin || area.size >= parseInt(filters.sizeMin);
    const matchesSizeMax = !filters.sizeMax || area.size <= parseInt(filters.sizeMax);
    
    // Date filters
    const areaDate = new Date(area.date);
    const matchesDateFrom = !filters.dateFrom || areaDate >= new Date(filters.dateFrom);
    const matchesDateTo = !filters.dateTo || areaDate <= new Date(filters.dateTo);
    
    return matchesSearch && matchesType && matchesSizeMin && matchesSizeMax && matchesDateFrom && matchesDateTo;
  });

  // Define columns for DataTable
  const columns: TableColumn<AgriculturalArea>[] = [
    {
      name: '#',
      selector: (row, index) => index + 1,
      sortable: true,
      width: '60px',
    },
    {
      name: 'الاسم',
      selector: row => row.name,
      sortable: true,
      cell: row => (
        <div className="flex items-center py-2">
          <div className="flex-shrink-0 h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
            <Map size={16} className="text-primary-600" />
          </div>
          <div className="mr-4">
            <div className="text-sm font-medium text-gray-900">{row.name}</div>
            {row.description && (
              <div className="text-xs text-gray-500">{row.description}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      name: 'نوع المحيط',
      selector: row => row.type,
      sortable: true,
      cell: row => (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeClass(row.type)}`}>
          {row.type === 'امتياز' ? 'محيط امتياز' : 'محيط حيازة على الملكية العقارية'}
        </span>
      ),
    },
    {
      name: 'المساحة (هكتار)',
      selector: row => row.size,
      sortable: true,
    },
    {
      name: 'تاريخ الإنشاء',
      selector: row => row.date,
      sortable: true,
    },
    {
      name: 'الإجراءات',
      cell: row => (
        <div className="flex items-center gap-2">
          <button
            className="text-primary-600 hover:text-primary-900 transition-colors"
            title="عرض الخريطة"
            onClick={() => handleKmlConvert(row)}
          >
            <MapPin size={16} />
          </button>
          <button
            className="text-secondary-600 hover:text-secondary-900 transition-colors"
            title="فتح في Google Earth"
            onClick={() => {
              window.open(`https://earth.google.com/web/search/${encodeURIComponent(row.name)}`, '_blank');
            }}
          >
            <ExternalLink size={16} />
          </button>
          <button
            className="text-secondary-600 hover:text-secondary-900 transition-colors"
            title="تنزيل KML"
            onClick={() => handleKmlConvert(row)}
          >
            <Download size={16} />
          </button>
          <button 
            className="text-secondary-600 hover:text-secondary-900 transition-colors" 
            title="تعديل"
            onClick={() => handleEdit(row)}
          >
            <Edit size={16} />
          </button>
          <button 
            className="text-red-600 hover:text-red-900 transition-colors" 
            title="حذف"
            onClick={() => handleDelete(row)}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
      button: true,
      width: '180px',
    },
  ];

  // Filter component for DataTable
  const FilterComponent = (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">نوع المحيط</label>
        <select
          name="type"
          value={filters.type}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
        >
          <option value="">جميع الأنواع</option>
          <option value="امتياز">محيط امتياز</option>
          <option value="حيازة">محيط حيازة على الملكية العقارية</option>
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">المساحة الأدنى (هكتار)</label>
        <input
          type="number"
          name="sizeMin"
          value={filters.sizeMin}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
          placeholder="المساحة الأدنى"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">المساحة الأقصى (هكتار)</label>
        <input
          type="number"
          name="sizeMax"
          value={filters.sizeMax}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
          placeholder="المساحة الأقصى"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">من تاريخ</label>
        <input
          type="date"
          name="dateFrom"
          value={filters.dateFrom}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ</label>
        <input
          type="date"
          name="dateTo"
          value={filters.dateTo}
          onChange={handleFilterChange}
          className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
        />
      </div>
      
      <div className="flex items-end">
        <button
          type="button"
          onClick={resetFilters}
          className="w-full p-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-sm transition-all"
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
          <h1 className="text-2xl font-bold text-gray-800 mb-2">المحيطات الفلاحية</h1>
          <p className="text-gray-600">إدارة وعرض جميع المحيطات الفلاحية</p>
        </div>
        
        <button 
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors shadow-sm"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={16} />
          <span>إضافة محيط جديد</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full p-2.5 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
              placeholder="البحث عن محيط..."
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
                <label className="block text-sm font-medium text-gray-700 mb-1">نوع المحيط</label>
                <select
                  name="type"
                  value={filters.type}
                  onChange={handleFilterChange}
                  className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                >
                  <option value="">جميع الأنواع</option>
                  <option value="امتياز">محيط امتياز</option>
                  <option value="حيازة">محيط حيازة على الملكية العقارية</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المساحة الأدنى (هكتار)</label>
                <input
                  type="number"
                  name="sizeMin"
                  value={filters.sizeMin}
                  onChange={handleFilterChange}
                  className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                  placeholder="المساحة الأدنى"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المساحة الأقصى (هكتار)</label>
                <input
                  type="number"
                  name="sizeMax"
                  value={filters.sizeMax}
                  onChange={handleFilterChange}
                  className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                  placeholder="المساحة الأقصى"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">من تاريخ</label>
                <input
                  type="date"
                  name="dateFrom"
                  value={filters.dateFrom}
                  onChange={handleFilterChange}
                  className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">إلى تاريخ</label>
                <input
                  type="date"
                  name="dateTo"
                  value={filters.dateTo}
                  onChange={handleFilterChange}
                  className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                />
              </div>
              
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="w-full p-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-sm transition-all"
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
        columns={columns}
        data={filteredAreas}
        title="المحيطات الفلاحية"
        loading={loading}
        pagination
        searchable
        searchPlaceholder="البحث عن محيط..."
        searchField="name"
        filterComponent={FilterComponent}
        paginationPerPage={10}
        paginationRowsPerPageOptions={[10, 25, 50, 100]}
      />

      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-primary-50 to-primary-100 p-4 border-b border-primary-100">
              <h2 className="text-xl font-bold text-gray-800">إضافة محيط فلاحي جديد</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowAddForm(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-content p-6 max-h-[80vh] overflow-y-auto">
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم المحيط</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Map size={16} className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="name"
                        value={newArea.name}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                        placeholder="أدخل اسم المحيط"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">المساحة الإجمالية (هكتار)</label>
                    <input
                      type="number"
                      name="size"
                      value={newArea.size}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                      placeholder="أدخل المساحة بالهكتار"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الإنشاء</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Calendar size={16} className="text-gray-400" />
                      </div>
                      <input
                        type="date"
                        name="date"
                        value={newArea.date}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">نوع المحيط</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Tag size={16} className="text-gray-400" />
                      </div>
                      <select
                        name="type"
                        value={newArea.type}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                        required
                      >
                        <option value="امتياز">محيط امتياز</option>
                        <option value="حيازة">محيط حيازة على الملكية العقارية</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">عدد القطع الكلي</label>
                    <input
                      type="number"
                      name="totalPlots"
                      value={newArea.totalPlots}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                      placeholder="أدخل عدد القطع الكلي"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">رابط Google Maps (اختياري)</label>
                    <input
                      type="text"
                      name="googleMapsUrl"
                      value={newArea.googleMapsUrl}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                      placeholder="أدخل رابط Google Maps"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">ملف KML (اختياري)</label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <Upload size={24} className="mx-auto text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label htmlFor="kml-file" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                            <span>اختر ملف KML</span>
                            <input
                              id="kml-file"
                              name="kmlFile"
                              type="file"
                              className="sr-only"
                              accept=".kml,.kmz"
                              onChange={handleFileChange}
                            />
                          </label>
                          <p className="pr-1">أو اسحب وأفلت</p>
                        </div>
                        <p className="text-xs text-gray-500">
                          KML أو KMZ حتى 10MB
                        </p>
                        {newArea.kmlFile && (
                          <p className="text-sm text-primary-600">
                            تم اختيار: {newArea.kmlFile.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">وصف المحيط</label>
                    <textarea
                      name="description"
                      value={newArea.description}
                      onChange={handleInputChange}
                      rows={3}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                      placeholder="أدخل وصف المحيط"
                    />
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                    onClick={() => setShowAddForm(false)}
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 shadow-sm"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>جاري الحفظ...</span>
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        <span>إضافة المحيط</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showEditForm && selectedArea && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-yellow-50 to-yellow-100 p-4 border-b border-yellow-100">
              <h2 className="text-xl font-bold text-gray-800">تعديل المحيط الفلاحي</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowEditForm(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-content p-6 max-h-[80vh] overflow-y-auto">
              <form onSubmit={handleEditSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم المحيط</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Map size={16} className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="name"
                        value={newArea.name}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                        placeholder="أدخل اسم المحيط"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">المساحة الإجمالية (هكتار)</label>
                    <input
                      type="number"
                      name="size"
                      value={newArea.size}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                      placeholder="أدخل المساحة بالهكتار"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الإنشاء</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Calendar size={16} className="text-gray-400" />
                      </div>
                      <input
                        type="date"
                        name="date"
                        value={newArea.date}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">نوع المحيط</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Tag size={16} className="text-gray-400" />
                      </div>
                      <select
                        name="type"
                        value={newArea.type}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                        required
                      >
                        <option value="امتياز">محيط امتياز</option>
                        <option value="حيازة">محيط حيازة على الملكية العقارية</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">عدد القطع الكلي</label>
                    <input
                      type="number"
                      name="totalPlots"
                      value={newArea.totalPlots}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                      placeholder="أدخل عدد القطع الكلي"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">رابط Google Maps (اختياري)</label>
                    <input
                      type="text"
                      name="googleMapsUrl"
                      value={newArea.googleMapsUrl}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                      placeholder="أدخل رابط Google Maps"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">ملف KML (اختياري)</label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <Upload size={24} className="mx-auto text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label htmlFor="kml-file" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                            <span>اختر ملف KML</span>
                            <input
                              id="kml-file"
                              name="kmlFile"
                              type="file"
                              className="sr-only"
                              accept=".kml,.kmz"
                              onChange={handleFileChange}
                            />
                          </label>
                          <p className="pr-1">أو اسحب وأفلت</p>
                        </div>
                        <p className="text-xs text-gray-500">
                          KML أو KMZ حتى 10MB
                        </p>
                        {newArea.kmlFile && (
                          <p className="text-sm text-primary-600">
                            تم اختيار: {newArea.kmlFile.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">وصف المحيط</label>
                    <textarea
                      name="description"
                      value={newArea.description}
                      onChange={handleInputChange}
                      rows={3}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                      placeholder="أدخل وصف المحيط"
                    />
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                    onClick={() => setShowAddForm(false)}
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 shadow-sm"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>جاري الحفظ...</span>
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        <span>إضافة المحيط</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showEditForm && selectedArea && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-yellow-50 to-yellow-100 p-4 border-b border-yellow-100">
              <h2 className="text-xl font-bold text-gray-800">تعديل المحيط الفلاحي</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowEditForm(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-content p-6 max-h-[80vh] overflow-y-auto">
              <form onSubmit={handleEditSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم المحيط</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Map size={16} className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="name"
                        value={newArea.name}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                        placeholder="أدخل اسم المحيط"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">المساحة الإجمالية (هكتار)</label>
                    <input
                      type="number"
                      name="size"
                      value={newArea.size}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                      placeholder="أدخل المساحة بالهكتار"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الإنشاء</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Calendar size={16} className="text-gray-400" />
                      </div>
                      <input
                        type="date"
                        name="date"
                        value={newArea.date}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">نوع المحيط</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Tag size={16} className="text-gray-400" />
                      </div>
                      <select
                        name="type"
                        value={newArea.type}
                        onChange={handleInputChange}
                        className="block w-full p-2 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                        required
                      >
                        <option value="امتياز">محيط امتياز</option>
                        <option value="حيازة">محيط حيازة على الملكية العقارية</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">عدد القطع الكلي</label>
                    <input
                      type="number"
                      name="totalPlots"
                      value={newArea.totalPlots}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                      placeholder="أدخل عدد القطع الكلي"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">رابط Google Maps (اختياري)</label>
                    <input
                      type="text"
                      name="googleMapsUrl"
                      value={newArea.googleMapsUrl}
                      onChange={handleInputChange}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                      placeholder="أدخل رابط Google Maps"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">ملف KML (اختياري)</label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <Upload size={24} className="mx-auto text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label htmlFor="kml-file-edit" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                            <span>اختر ملف KML</span>
                            <input
                              id="kml-file-edit"
                              name="kmlFile"
                              type="file"
                              className="sr-only"
                              accept=".kml,.kmz"
                              onChange={handleFileChange}
                            />
                          </label>
                          <p className="pr-1">أو اسحب وأفلت</p>
                        </div>
                        <p className="text-xs text-gray-500">
                          KML أو KMZ حتى 10MB
                        </p>
                        {newArea.kmlFile && (
                          <p className="text-sm text-primary-600">
                            تم اختيار: {newArea.kmlFile.name}
                          </p>
                        )}
                        {selectedArea.kmlUrl && !newArea.kmlFile && (
                          <p className="text-sm text-blue-600">
                            <a href={selectedArea.kmlUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1">
                              <Download size={14} />
                              <span>تنزيل ملف KML الحالي</span>
                            </a>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">وصف المحيط</label>
                    <textarea
                      name="description"
                      value={newArea.description}
                      onChange={handleInputChange}
                      rows={3}
                      className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-yellow-500 focus:border-yellow-500 shadow-sm"
                      placeholder="أدخل وصف المحيط"
                    />
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                    onClick={() => setShowEditForm(false)}
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50 shadow-sm"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>جاري التحديث...</span>
                      </>
                    ) : (
                      <>
                        <Edit size={16} />
                        <span>تحديث المحيط</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && selectedArea && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-red-50 to-red-100 p-4 border-b border-red-100">
              <h2 className="text-xl font-bold text-gray-800">تأكيد الحذف</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowDeleteConfirm(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-gray-700 mb-4">
                هل أنت متأكد من رغبتك في حذف المحيط "{selectedArea.name}"؟ هذا الإجراء لا يمكن التراجع عنه.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                  onClick={() => setShowDeleteConfirm(false)}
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

      {/* KML Map Modal */}
      {showKmlModal && selectedArea && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-secondary-50 to-secondary-100 p-4 border-b border-secondary-100">
              <h2 className="text-xl font-bold text-gray-800">خريطة المحيط الفلاحي</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowKmlModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <KmlMap 
                areaName={selectedArea.name} 
                description={selectedArea.description || `محيط ${selectedArea.type} - ${selectedArea.name}`} 
                kmlUrl={selectedArea.kmlUrl}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgriculturalAreas;