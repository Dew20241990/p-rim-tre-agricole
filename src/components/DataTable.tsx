import React, { useState } from 'react';
import DataTable, { TableColumn } from 'react-data-table-component';
import { Search, Filter, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  title?: string;
  loading?: boolean;
  pagination?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchField?: string | string[];
  filterComponent?: React.ReactNode;
  onRowClicked?: (row: T) => void;
  noDataComponent?: React.ReactNode;
  paginationPerPage?: number;
  paginationRowsPerPageOptions?: number[];
  customStyles?: any;
}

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

function DataTableComponent<T>({
  columns,
  data,
  title,
  loading = false,
  pagination = true,
  searchable = true,
  searchPlaceholder = "بحث...",
  searchField,
  filterComponent,
  onRowClicked,
  noDataComponent,
  paginationPerPage = 10,
  paginationRowsPerPageOptions = [10, 25, 50, 100],
  customStyles: propCustomStyles,
}: DataTableProps<T>) {
  const [filterText, setFilterText] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  const filteredItems = React.useMemo(() => {
    if (!searchable || !filterText) return data;
    
    return data.filter(item => {
      if (typeof searchField === 'string') {
        const value = (item as any)[searchField];
        return value && value.toString().toLowerCase().includes(filterText.toLowerCase());
      } else if (Array.isArray(searchField)) {
        return searchField.some(field => {
          const value = (item as any)[field];
          return value && value.toString().toLowerCase().includes(filterText.toLowerCase());
        });
      } else {
        // If no searchField is provided, search all string properties
        return Object.keys(item).some(key => {
          const value = (item as any)[key];
          return typeof value === 'string' && value.toLowerCase().includes(filterText.toLowerCase());
        });
      }
    });
  }, [data, filterText, searchable, searchField]);

  const subHeaderComponent = React.useMemo(() => {
    return (
      <div className="w-full flex flex-col md:flex-row gap-4 mb-4">
        {searchable && (
          <div className="relative flex-1">
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full p-2.5 pr-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 shadow-sm transition-all"
              placeholder={searchPlaceholder}
              value={filterText}
              onChange={e => setFilterText(e.target.value)}
            />
          </div>
        )}
        
        {filterComponent && (
          <div className="flex items-center">
            <button 
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg hover:bg-gray-200 transition-all shadow-sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={16} />
              <span>تصفية</span>
              {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        )}
      </div>
    );
  }, [filterText, searchable, searchPlaceholder, filterComponent, showFilters]);

  // Fix for the button attribute warning
  const fixedColumns = React.useMemo(() => {
    return columns.map(column => {
      if (column.button === true) {
        return {
          ...column,
          // Convert boolean to string for the button attribute
          button: "true" as any
        };
      }
      return column;
    });
  }, [columns]);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <DataTable
        columns={fixedColumns}
        data={filteredItems}
        title={title}
        progressPending={loading}
        pagination={pagination}
        paginationPerPage={paginationPerPage}
        paginationRowsPerPageOptions={paginationRowsPerPageOptions}
        subHeader={searchable || !!filterComponent}
        subHeaderComponent={subHeaderComponent}
        persistTableHead
        onRowClicked={onRowClicked}
        noDataComponent={noDataComponent || 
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
        customStyles={{ ...customStyles, ...propCustomStyles }}
        direction="rtl"
      />
      
      {showFilters && filterComponent && (
        <div className="p-4 border-t border-gray-200 bg-gray-50 animate-fadeIn">
          {filterComponent}
        </div>
      )}
    </div>
  );
}

export default DataTableComponent;