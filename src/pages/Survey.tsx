import React, { useState } from 'react';
import { Users, Book, FileCheck } from 'lucide-react';
import CC4Component from './survey/CC4';
import LandRegistry from './survey/LandRegistry';
import ResolutiveContract from './survey/ResolutiveContract';

const Survey: React.FC = () => {
  const [activeTab, setActiveTab] = useState('cc4');

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">مسح الأراضي</h1>
        <p className="text-gray-600">إدارة CC4 والدفتر العقاري وعقود إزالة الشرط الفاسخ</p>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex space-x-4 rtl:space-x-reverse p-4">
            <button
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'cc4'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('cc4')}
            >
              <Users size={18} />
              <span>CC4</span>
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'landRegistry'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('landRegistry')}
            >
              <Book size={18} />
              <span>الدفتر العقاري</span>
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'resolutiveContract'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('resolutiveContract')}
            >
              <FileCheck size={18} />
              <span>عقد إزالة الشرط الفاسخ</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'cc4' && <CC4Component />}
          {activeTab === 'landRegistry' && <LandRegistry />}
          {activeTab === 'resolutiveContract' && <ResolutiveContract />}
        </div>
      </div>
    </div>
  );
};

export default Survey;