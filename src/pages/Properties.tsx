import React, { useState } from 'react';
import { FileText, FileCheck } from 'lucide-react';
import AdministrativeContract from './properties/AdministrativeContract';
import ResolutiveContract from './properties/ResolutiveContract';

const Properties: React.FC = () => {
  const [activeTab, setActiveTab] = useState('administrative');

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">أملاك الدولة</h1>
        <p className="text-gray-600">إدارة العقود الإدارية وعقود إزالة الشرط الفاسخ</p>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex space-x-4 rtl:space-x-reverse p-4">
            <button
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'administrative'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('administrative')}
            >
              <FileText size={18} />
              <span>العقد الإداري</span>
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'resolutive'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('resolutive')}
            >
              <FileCheck size={18} />
              <span>عقد إزالة الشرط الفاسخ</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'administrative' && <AdministrativeContract />}
          {activeTab === 'resolutive' && <ResolutiveContract />}
        </div>
      </div>
    </div>
  );
};

export default Properties;