import React, { useState } from 'react';
import { Bell, User, Menu, X, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Function to get role name in Arabic
  const getRoleName = (role: string): string => {
    switch (role) {
      case 'admin':
        return 'مدير النظام';
      case 'daira':
        return 'مدير الدائرة';
      case 'secretariat':
        return 'مدير الأمانة العامة';
      case 'agriculture':
        return 'مدير الفلاحة';
      case 'survey':
        return 'مدير مسح الأراضي';
      case 'properties':
        return 'مدير أملاك الدولة';
      default:
        return 'مستخدم';
    }
  };

  // Sample notifications
  const notifications = [
    { id: 1, title: 'تم إضافة مستفيد جديد', time: 'منذ 5 دقائق', read: false },
    { id: 2, title: 'تم تعديل محضر الدائرة', time: 'منذ 30 دقيقة', read: false },
    { id: 3, title: 'تم إضافة محيط جديد', time: 'منذ ساعتين', read: true },
  ];
  
  return (
    <header className="bg-white shadow-sm py-4 px-4 md:px-6 border-b border-gray-200 sticky top-0 z-20">
      <div className="flex justify-between items-center">
        {/* Mobile menu button - visible on small screens */}
        <button 
          className="lg:hidden text-gray-500 hover:text-gray-700 focus:outline-none"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        
        {/* Title in the center */}
        <div className="hidden md:block w-1/3 lg:w-auto">
          {/* Empty div for spacing on the right side on desktop */}
        </div>
        
        <div className="flex-1 text-center">
          <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">تسيير وادارة المحيطات الفلاحية في المنطقة الجنوبية لولاية خنشلة</h2>
        </div>
        
        {/* User and notifications on the left */}
        <div className="flex items-center gap-2 md:gap-4 justify-end">
          {/* Notifications */}
          <div className="relative">
            <button 
              className="relative p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors"
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
            >
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 bg-accent-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {notifications.filter(n => !n.read).length}
              </span>
            </button>
            
            {/* Notifications dropdown */}
            {showNotifications && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-lg shadow-lg overflow-hidden z-50 border border-gray-200">
                <div className="p-3 bg-primary-50 border-b border-primary-100 flex justify-between items-center">
                  <h3 className="font-medium text-primary-800">الإشعارات</h3>
                  <button className="text-xs text-primary-600 hover:text-primary-800">
                    تعيين الكل كمقروء
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                      {notifications.map(notification => (
                        <div 
                          key={notification.id} 
                          className={`p-3 hover:bg-gray-50 cursor-pointer ${!notification.read ? 'bg-blue-50' : ''}`}
                        >
                          <div className="flex justify-between">
                            <p className="text-sm font-medium text-gray-800">{notification.title}</p>
                            {!notification.read && (
                              <span className="h-2 w-2 bg-primary-500 rounded-full"></span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-gray-500">
                      لا توجد إشعارات جديدة
                    </div>
                  )}
                </div>
                <div className="p-2 bg-gray-50 border-t border-gray-100 text-center">
                  <button className="text-xs text-primary-600 hover:text-primary-800">
                    عرض كل الإشعارات
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* User profile */}
          <div className="relative">
            <button 
              className="flex items-center gap-2 hover:bg-gray-50 p-2 rounded-md transition-colors"
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
            >
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-md">
                <User size={18} className="text-white" />
              </div>
              <div className="text-sm hidden md:block">
                <p className="font-medium text-gray-700">{user?.name || 'أحمد محمد'}</p>
                <p className="text-xs text-gray-500">{user ? getRoleName(user.role) : 'مستخدم'}</p>
              </div>
            </button>
            
            {/* User dropdown */}
            {showUserMenu && (
              <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg overflow-hidden z-50 border border-gray-200">
                <div className="p-3 bg-primary-50 border-b border-primary-100">
                  <p className="font-medium text-gray-800">{user?.name || 'أحمد محمد'}</p>
                  <p className="text-xs text-gray-500">{user?.email || 'ahmed@example.com'}</p>
                </div>
                <div className="py-1">
                  <Link 
                    to="/profile" 
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <User size={16} className="text-gray-500" />
                    <span>الملف الشخصي</span>
                  </Link>
                  <Link 
                    to="/account" 
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <Settings size={16} className="text-gray-500" />
                    <span>إعدادات الحساب</span>
                  </Link>
                </div>
                <div className="py-1 border-t border-gray-100">
                  <button 
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                  >
                    <LogOut size={16} />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Mobile view - title appears above the user info */}
      <div className="md:hidden mt-2 text-center">
        <h2 className="text-base font-semibold text-gray-800">  تسيير ادارة المحيطات الفلاحية في المنطقة الجنوبية ولاية خنشلة</h2>
      </div>
    </header>
  );
};

export default Header;