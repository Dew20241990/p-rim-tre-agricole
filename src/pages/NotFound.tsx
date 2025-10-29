import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-primary-600">404</h1>
        <h2 className="mt-4 text-2xl font-semibold text-gray-900">الصفحة غير موجودة</h2>
        <p className="mt-2 text-gray-600">عذراً، الصفحة التي تبحث عنها غير موجودة.</p>
        <Link
          to="/"
          className="mt-6 inline-block px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
        >
          العودة إلى الرئيسية
        </Link>
      </div>
    </div>
  );
};

export default NotFound;