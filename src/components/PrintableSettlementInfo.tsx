import React, { forwardRef } from 'react';
import { SettlementItem } from '../types';

interface PrintableSettlementInfoProps {
  data: SettlementItem;
}

const PrintableSettlementInfo = forwardRef<HTMLDivElement, PrintableSettlementInfoProps>(
  ({ data }, ref) => {
    // Get status text for each department
    const getStatusText = (status: string) => {
      switch (status) {
        case 'مكتمل': return 'مكتمل ✓';
        case 'معلق': return 'معلق ⏱';
        case 'مرفوض': return 'مرفوض ✗';
        case 'جاري': return 'جاري ⏱';
        default: return status;
      }
    };

    return (
      <div ref={ref} className="p-8 bg-white" style={{ direction: 'rtl', fontFamily: 'Tajawal, sans-serif' }}>
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-lg font-bold">الجمهورية الجزائرية الديمقراطية الشعبية</div>
          <div className="text-lg font-bold mt-2">متابعة التسوية العقارية للمحيطات</div>
          <div className="text-lg font-bold mt-2">الأمانة العامة</div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold border-b-2 border-t-2 border-black py-2 inline-block px-8">بطاقة معلومات</h1>
        </div>

        {/* Personal Information */}
        <div className="mb-6">
          <h2 className="text-lg font-bold border-b border-gray-400 pb-1 mb-3">المعلومات الشخصية</h2>
          <div className="grid grid-cols-1 gap-2">
            <div className="flex">
              <div className="w-1/3 font-bold">رقم التعريف الوطني:</div>
              <div>{data.nationalId || '-'}</div>
            </div>
            <div className="flex">
              <div className="w-1/6 font-bold">الاسم:</div>
              <div className="w-1/6">{data.firstName || '-'}</div>
              <div className="w-1/6 font-bold">اللقب:</div>
              <div className="w-1/6">{data.lastName || '-'}</div>
              <div className="w-1/6 font-bold">تاريخ الميلاد:</div>
              <div className="w-1/6">{data.birthDate || '-'}</div>
            </div>
            <div className="flex">
              <div className="w-1/6 font-bold">مكان الميلاد:</div>
              <div className="w-1/6">{data.birthPlace || '-'}</div>
              <div className="w-1/6 font-bold">مكان الإقامة:</div>
              <div className="w-2/3">{data.residencePlace || '-'}</div>
            </div>
            <div className="flex">
              <div className="w-1/6 font-bold">اسم الأب:</div>
              <div className="w-1/6">{data.fatherName || '-'}</div>
              <div className="w-1/6 font-bold">اسم الأم:</div>
              <div className="w-1/6">{data.motherName || '-'}</div>
              <div className="w-1/6 font-bold">لقب الأم:</div>
              <div className="w-1/6">{data.motherLastName || '-'}</div>
            </div>
            <div className="flex">
              <div className="w-1/3 font-bold">الحالة العائلية:</div>
              <div>{data.maritalStatus || '-'}</div>
            </div>
          </div>
        </div>

        {/* Decision and Area Information */}
        <div className="mb-6">
          <h2 className="text-lg font-bold border-b border-gray-400 pb-1 mb-3">معلومات القرار والمحيط</h2>
          <div className="grid grid-cols-1 gap-2">
            <div className="flex">
              <div className="w-1/6 font-bold">رقم القرار:</div>
              <div className="w-1/6">{data.decision || '-'}</div>
              <div className="w-1/6 font-bold">تاريخ القرار:</div>
              <div className="w-1/6">{data.decisionDate || '-'}</div>
              <div className="w-1/6 font-bold">موضوع القرار:</div>
              <div className="w-1/6">{data.decisionSubject || '-'}</div>
            </div>
            <div className="flex">
              <div className="w-1/6 font-bold">المحيط:</div>
              <div className="w-1/6">{data.area || '-'}</div>
              <div className="w-1/6 font-bold">المساحة:</div>
              <div className="w-1/6">{data.plotArea ? `${data.plotArea} هكتار` : '-'}</div>
              <div className="w-1/6 font-bold">رقم القطعة:</div>
              <div className="w-1/6">{data.plotNumber || '-'}</div>
            </div>
          </div>
        </div>

        {/* Resolutive Condition Information */}
        <div className="mb-6">
          <h2 className="text-lg font-bold border-b border-gray-400 pb-1 mb-3">معلومات الشرط الفاسخ</h2>
          <div className="grid grid-cols-1 gap-2">
            <div className="flex">
              <div className="w-1/3 font-bold">حالة الشرط الفاسخ:</div>
              <div>{getStatusText(data.departments.agriculture.status)}</div>
            </div>
            <div className="flex">
              <div className="w-1/3 font-bold">تاريخ إزالة الشرط الفاسخ:</div>
              <div>{data.departments.agriculture.date !== '-' ? data.departments.agriculture.date : 'لم يتم بعد'}</div>
            </div>
          </div>
        </div>

        {/* Administrative Contract Information */}
        <div className="mb-6">
          <h2 className="text-lg font-bold border-b border-gray-400 pb-1 mb-3">معلومات العقد الإداري</h2>
          <div className="grid grid-cols-1 gap-2">
            <div className="flex">
              <div className="w-1/3 font-bold">حالة العقد الإداري:</div>
              <div>{getStatusText(data.departments.secretariat.status)}</div>
            </div>
            <div className="flex">
              <div className="w-1/3 font-bold">تاريخ العقد الإداري:</div>
              <div>{data.departments.secretariat.date !== '-' ? data.departments.secretariat.date : 'لم يتم بعد'}</div>
            </div>
          </div>
        </div>

        {/* Land Registry Information */}
        <div className="mb-6">
          <h2 className="text-lg font-bold border-b border-gray-400 pb-1 mb-3">معلومات الدفتر العقاري</h2>
          <div className="grid grid-cols-1 gap-2">
            <div className="flex">
              <div className="w-1/3 font-bold">حالة الدفتر العقاري:</div>
              <div>{getStatusText(data.departments.survey.status)}</div>
            </div>
            <div className="flex">
              <div className="w-1/3 font-bold">تاريخ الدفتر العقاري:</div>
              <div>{data.departments.survey.date !== '-' ? data.departments.survey.date : 'لم يتم بعد'}</div>
            </div>
          </div>
        </div>

        {/* Resolutive Condition Removal Information */}
        <div className="mb-6">
          <h2 className="text-lg font-bold border-b border-gray-400 pb-1 mb-3">معلومات إزالة الشرط الفاسخ</h2>
          <div className="grid grid-cols-1 gap-2">
            <div className="flex">
              <div className="w-1/3 font-bold">حالة إزالة الشرط الفاسخ:</div>
              <div>{getStatusText(data.departments.properties.status)}</div>
            </div>
            <div className="flex">
              <div className="w-1/3 font-bold">تاريخ إزالة الشرط الفاسخ:</div>
              <div>{data.departments.properties.date !== '-' ? data.departments.properties.date : 'لم يتم بعد'}</div>
            </div>
          </div>
        </div>

        {/* Progress Information */}
        <div className="mb-6">
          <h2 className="text-lg font-bold border-b border-gray-400 pb-1 mb-3">معلومات التقدم</h2>
          <div className="grid grid-cols-1 gap-2">
            <div className="flex">
              <div className="w-1/3 font-bold">نسبة التقدم الإجمالية:</div>
              <div>{data.progress}%</div>
            </div>
            <div className="flex">
              <div className="w-1/3 font-bold">الحالة العامة:</div>
              <div>{data.status}</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 flex justify-between">
          <div>
            <div className="font-bold">التاريخ: {new Date().toLocaleDateString('ar-DZ')}</div>
          </div>
          <div>
            <div className="font-bold">توقيع المسؤول:</div>
            <div className="mt-8">................................</div>
          </div>
        </div>
      </div>
    );
  }
);

PrintableSettlementInfo.displayName = 'PrintableSettlementInfo';

export default PrintableSettlementInfo;