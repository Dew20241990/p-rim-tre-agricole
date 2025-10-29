import React, { useState } from 'react';
import { Users, FileCheck } from 'lucide-react';
import Beneficiaries from './agriculture/Beneficiaries';
import ResolutiveCondition from './agriculture/ResolutiveCondition';

const Agriculture: React.FC = () => {
  const [activeTab, setActiveTab] = useState('beneficiaries');

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">مديرية الفلاحة</h1>
        <p className="text-gray-600">إدارة المستفيدين وإزالة الشرط الفاسخ</p>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex space-x-4 rtl:space-x-reverse p-4">
            <button
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'beneficiaries'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('beneficiaries')}
            >
              <Users size={18} />
              <span>المستفيدين</span>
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
              <span>إزالة الشرط الفاسخ</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'beneficiaries' ? (
            <Beneficiaries />
          ) : (
            <ResolutiveCondition />
          )}
        </div>
      </div>
    </div>
  );
};

export default Agriculture;