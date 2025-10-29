import React, { useState } from 'react';
import DataTable, { TableColumn } from 'react-data-table-component';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Download, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Clock3, 
  SlidersHorizontal,
  CheckCircle,
  ExternalLink,
  Printer
} from 'lucide-react';
import { SettlementItem } from '../types';
import { useNavigate } from 'react-router-dom';

interface SettlementDataTableProps {
  data: SettlementItem[];
  onMapClick: (areaName: string, kmlUrl?: string) => void;
  onConfirmSettlement: (id: number) => void;
  onPrintInfo: (item: SettlementItem) => void;
}

const SettlementDataTable: React.FC<SettlementDataTableProps> = ({ 
  data, 
  onMapClick,
  onConfirmSettlement,
  onPrintInfo
}) => {
  const [filterText, setFilterText] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    area: '',
    decision: '',
    department: '',
    status: '',
    progress: ''
  });
  const navigate = useNavigate();

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      area: '',
      decision: '',
      department: '',
      status: '',
      progress: ''
    });
    setFilterText('');
  };

  // Filter data based on search and filters
  const filteredData = data.filter(item => {
    // Search filter
    const matchesSearch = 
      (item.beneficiary && item.beneficiary.toLowerCase().includes(filterText.toLowerCase())) || 
      (item.area && item.area.toLowerCase().includes(filterText.toLowerCase())) || 
      (item.decision && item.decision.toLowerCase().includes(filterText.toLowerCase()));
    
    // Area filter
    const matchesArea = !filters.area || (item.area && item.area === filters.area);
    
    // Decision filter
    const matchesDecision = !filters.decision || (item.decision && item.decision === filters.decision);
    
    // Department filter
    const matchesDepartment = !filters.department || 
      (filters.department && item.departments && 
       item.departments[filters.department as keyof typeof item.departments] && 
       item.departments[filters.department as keyof typeof item.departments].status !== 'معلق');
    
    // Status filter
    const matchesStatus = !filters.status || item.status === filters.status;
    
    // Progress filter
    const matchesProgress = !filters.progress || 
      (filters.progress === 'complete' && item.progress === 100) ||
      (filters.progress === 'inProgress' && item.progress > 0 && item.progress < 100) ||
      (filters.progress === 'notStarted' && item.progress === 0);
    
    return matchesSearch && matchesArea && matchesDecision && matchesDepartment && matchesStatus && matchesProgress;
  });

  // Get unique areas and decisions for filters
  const uniqueAreas = Array.from(new Set(data.map(item => item.area))).filter(Boolean);
  const uniqueDecisions = Array.from(new Set(data.map(item => item.decision))).filter(Boolean);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'مكتمل': return <CheckCircle2 size={16} className="text-primary-500" />;
      case 'معلق': return <Clock3 size={16} className="text-yellow-500" />;
      case 'مرفوض': return <XCircle size={16} className="text-red-500" />;
      case 'قيد المعالجة': return <Clock size={16} className="text-secondary-500" />;
      case 'جاري': return <Clock size={16} className="text-secondary-500" />;
      default: return <Clock size={16} className="text-gray-500" />;
    }
  };

  const getContractTypeClass = (type: string) => {
    return type === 'امتياز' 
      ? 'bg-secondary-100 text-secondary-800' 
      : 'bg-purple-100 text-purple-800';
  };

  const columns: TableColumn<SettlementItem>[] = [
    {
      name: 'المستفيد',
      selector: row => row.beneficiary,
      sortable: true,
      cell: row => (
        <div className="text-sm font-medium text-gray-900">
          {row.beneficiary}
        </div>
      ),
    },
    {
      name: 'المحيط',
      selector: row => row.area,
      sortable: true,
    },
    {
      name: 'القرار',
      selector: row => row.decision,
      sortable: true,
    },
    {
      name: 'نوع العقد',
      selector: row => row.contractType,
      sortable: true,
      cell: row => (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getContractTypeClass(row.contractType)}`}>
          {row.contractType === 'امتياز' ? 'عقد امتياز' : 'عقد حيازة'}
        </span>
      ),
    },
    {
      name: 'التقدم',
      selector: row => row.progress,
      sortable: true,
      cell: row => (
        <div className="flex items-center w-full">
          <div className="flex-1 h-2 bg-gray-200 rounded-full mr-2 overflow-hidden">
            <div 
              className={`h-2 rounded-full ${
                row.status === 'مكتمل' 
                  ? 'bg-primary-500' 
                  : row.status === 'معلق' 
                    ? 'bg-yellow-500' 
                    : 'bg-secondary-500'
              }`} 
              style={{ width: `${row.progress}%` }}
            ></div>
          </div>
          <span className="text-xs text-gray-500 w-8 text-left">{row.progress}%</span>
        </div>
      ),
    },
    {
      name: 'الدائرة',
      selector: row => row.departments.district.status,
      sortable: true,
      cell: row => (
        <div className="flex flex-col items-center">
          {getStatusIcon(row.departments.district.status)}
          <span className="text-xs mt-1">{row.departments.district.date}</span>
        </div>
      ),
    },
    {
      name: 'الأمانة العامة',
      selector: row => row.departments.secretariat.status,
      sortable: true,
      cell: row => (
        <div className="flex flex-col items-center">
          {getStatusIcon(row.departments.secretariat.status)}
          <span className="text-xs mt-1">{row.departments.secretariat.date}</span>
        </div>
      ),
    },
    {
      name: 'مديرية الفلاحة',
      selector: row => row.departments.agriculture.status,
      sortable: true,
      cell: row => (
        <div className="flex flex-col items-center">
          {getStatusIcon(row.departments.agriculture.status)}
          <span className="text-xs mt-1">{row.departments.agriculture.date}</span>
        </div>
      ),
    },
    {
      name: 'مسح الأراضي',
      selector: row => row.departments.survey.status,
      sortable: true,
      cell: row => (
        <div className="flex flex-col items-center">
          {getStatusIcon(row.departments.survey.status)}
          <span className="text-xs mt-1">{row.departments.survey.date}</span>
        </div>
      ),
    },
    {
      name: 'أملاك الدولة',
      selector: row => row.departments.properties.status,
      sortable: true,
      cell: row => (
        <div className="flex flex-col items-center">
          {getStatusIcon(row.departments.properties.status)}
          <span className="text-xs mt-1">{row.departments.properties.date}</span>
        </div>
      ),
    },
    {
      name: 'الإجراءات',
      cell: row => (
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1">
            <button
              onClick={() => onMapClick(row.area, row.areaMapUrl)}
              className="inline-flex items-center text-primary-600 hover:text-primary-800 transition-colors"
              title="عرض على الخريطة"
            >
              <MapPin size={16} className="ml-1" />
              <span className="text-xs">الخريطة</span>
            </button>
            <button
              onClick={() => window.open(`https://earth.google.com/web/search/${encodeURIComponent(row.area)}`, '_blank')}
              className="inline-flex items-center text-secondary-600 hover:text-secondary-800 transition-colors text-xs"
              title="فتح في Google Earth"
            >
              <ExternalLink size={14} className="ml-1" />
              <span>Earth</span>
            </button>
          </div>
          <div className="flex items-center gap-1 mt-1">
            <button
              onClick={() => onPrintInfo(row)}
              className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors text-xs"
              title="طباعة بطاقة المعلومات"
            >
              <Printer size={14} className="ml-1" />
              <span>طباعة</span>
            </button>
            {row.progress === 100 && (
              <button
                onClick={() => onConfirmSettlement(row.id)}
                className="inline-flex items-center text-green-600 hover:text-green-800 transition-colors text-xs bg-green-50 px-2 py-1 rounded-full"
                title="تأكيد التسوية"
              >
                <CheckCircle size={14} className="ml-1" />
                <span>تأكيد</span>
              </button>
            )}
          </div>
        </div>
      ),
      button: true,
      width: '150px',
    },
  ];

  const customStyles = {
    headRow: {
      style: {
        backgroundColor: '#f0f9f4',
        borderBottomWidth: '1px',
        borderBottomColor: '#d1e7dd',
        borderTopLeftRadius: '0.5rem',
        borderTopRightRadius: '0.5rem',
      },
    },
    headCells: {
      style: {
        fontSize: '0.75rem',
        fontWeight: '600',
        textTransform: 'uppercase',
        color: '#27a873',
        paddingLeft: '16px',
        paddingRight: '16px',
        paddingTop: '12px',
        paddingBottom: '12px',
      },
    },
    rows: {
      style: {
        fontSize: '0.875rem',
        fontWeight: '400',
        color: '#1f2937',
        backgroundColor: '#ffffff',
        minHeight: '48px',
        '&:hover': {
          backgroundColor: '#f9fafb',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
          transform: 'translateY(-1px)',
          transition: 'all 0.2s',
        },
      },
      highlightOnHoverStyle: {
        backgroundColor: '#f3f4f6',
        borderBottomColor: '#e5e7eb',
        outline: '1px solid #e5e7eb',
        transition: 'all 0.2s',
      },
    },
    pagination: {
      style: {
        fontSize: '0.875rem',
        minHeight: '56px',
        borderTopWidth: '1px',
        borderTopColor: '#e5e7eb',
        borderBottomLeftRadius: '0.5rem',
        borderBottomRightRadius: '0.5rem',
      },
      pageButtonsStyle: {
        borderRadius: '0.375rem',
        height: '32px',
        width: '32px',
        padding: '0',
        margin: '0 4px',
        cursor: 'pointer',
        transition: '0.2s ease-out',
        color: '#27a873',
        fill: '#27a873',
        backgroundColor: 'transparent',
        '&:disabled': {
          cursor: 'not-allowed',
          color: '#d1d5db',
          fill: '#d1d5db',
        },
        '&:hover:not(:disabled)': {
          backgroundColor: '#eefbf4',
        },
        '&:focus': {
          outline: 'none',
          backgroundColor: '#d6f5e3',
        },
      },
    },
    noData: {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6b7280',
        padding: '24px',
      },
    },
    progress: {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#27a873',
        padding: '24px',
      },
    },
  };

  const subHeaderComponent = (
    <div className="w-full flex flex-col md:flex-row gap-4 mb-4">
      <div className="relative flex-1">
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <Search size={18} className="text-gray-400" />
        </div>
        <input
          type="text"
          className="block w-full p-2.5 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm transition-all"
          placeholder="البحث عن مستفيد أو محيط أو قرار..."
          value={filterText}
          onChange={e => setFilterText(e.target.value)}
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
  );

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={filteredData}
        pagination
        paginationPerPage={10}
        paginationRowsPerPageOptions={[10, 25, 50]}
        subHeader
        subHeaderComponent={subHeaderComponent}
        persistTableHead
        customStyles={customStyles}
        noDataComponent={
          <div className="p-8 text-center">
            <Search size={40} className="mx-auto text-gray-300 mb-3" />
            <div className="text-gray-500 font-medium">لا توجد بيانات متاحة</div>
            <div className="text-gray-400 text-sm mt-1">حاول تغيير معايير البحث أو التصفية</div>
          </div>
        }
        progressComponent={
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-3"></div>
            <div className="text-primary-600 font-medium">جاري تحميل البيانات...</div>
          </div>
        }
        direction="rtl"
      />

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 animate-fadeIn">
          <h3 className="text-md font-medium text-gray-700 mb-4">خيارات التصفية المتقدمة</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">المحيط</label>
              <select
                name="area"
                value={filters.area}
                onChange={handleFilterChange}
                className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
              >
                <option value="">جميع المحيطات</option>
                {uniqueAreas.map(area => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">القرار</label>
              <select
                name="decision"
                value={filters.decision}
                onChange={handleFilterChange}
                className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
              >
                <option value="">جميع القرارات</option>
                {uniqueDecisions.map(decision => (
                  <option key={decision} value={decision}>{decision}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الإدارة</label>
              <select
                name="department"
                value={filters.department}
                onChange={handleFilterChange}
                className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
              >
                <option value="">جميع الإدارات</option>
                <option value="district">الدائرة</option>
                <option value="secretariat">الأمانة العامة</option>
                <option value="agriculture">مديرية الفلاحة</option>
                <option value="survey">مسح الأراضي</option>
                <option value="properties">أملاك الدولة</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
              >
                <option value="">جميع الحالات</option>
                <option value="مكتمل">مكتمل</option>
                <option value="جاري">جاري</option>
                <option value="معلق">معلق</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نسبة التقدم</label>
              <select
                name="progress"
                value={filters.progress}
                onChange={handleFilterChange}
                className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
              >
                <option value="">الكل</option>
                <option value="complete">مكتمل (100%)</option>
                <option value="inProgress">قيد التنفيذ (1-99%)</option>
                <option value="notStarted">لم يبدأ (0%)</option>
              </select>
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
  );
};

export default SettlementDataTable;