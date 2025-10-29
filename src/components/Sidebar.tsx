import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Building2,
  Tractor,
  Users,
  FileText,
  MapPin,
  Landmark,
  Wrench,
  Building,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronUp,
  Map,
  UserCircle,
  User,
  Settings,
  UserCog
} from 'lucide-react';
import { MenuItem } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  isCollapsed?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed = false }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['agriculture']);
  const { logout, user } = useAuth();
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 1024);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Update isMobileView on window resize
  useEffect(() => {
    const handleResize = () => {
      const newIsMobileView = window.innerWidth < 1024;
      setIsMobileView(newIsMobileView);
      
      // If switching to desktop view, ensure drawer is closed
      if (!newIsMobileView) {
        setIsDrawerOpen(false);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Define all available menu items
  const allMenuItems: MenuItem[] = [
    {
      id: 'dashboard',
      title: 'لوحة التحكم',
      icon: 'LayoutDashboard',
      path: '/dashboard'
    },
    {
      id: 'district',
      title: 'الدائرة',
      icon: 'Building2',
      path: '/district'
    },
    {
      id: 'agriculture',
      title: 'مديرية الفلاحة',
      icon: 'Tractor',
      path: '/agriculture',
      children: [
        {
          id: 'areas',
          title: 'المحيطات',
          icon: 'Map',
          path: '/areas'
        },
        {
          id: 'decisions',
          title: 'القرارات',
          icon: 'FileText',
          path: '/decisions'
        },
        {
          id: 'beneficiaries',
          title: 'المستفيدين',
          icon: 'Users',
          path: '/agriculture'
        }
      ]
    },
    {
      id: 'survey',
      title: 'مسح الأراضي',
      icon: 'MapPin',
      path: '/survey'
    },
    {
      id: 'properties',
      title: 'أملاك الدولة',
      icon: 'Landmark',
      path: '/properties'
    },
    {
      id: 'technical',
      title: 'مديرية الشؤون التقنية',
      icon: 'Wrench',
      path: '/technical'
    },
    {
      id: 'secretariat',
      title: 'الأمانة العامة',
      icon: 'Building',
      path: '/secretariat'
    },
    {
      id: 'admin',
      title: 'إدارة النظام',
      icon: 'Settings',
      path: '/admin',
      children: [
        {
          id: 'users',
          title: 'إدارة المستخدمين',
          icon: 'UserCog',
          path: '/admin/users'
        }
      ]
    },
    {
      id: 'profile',
      title: 'الملف الشخصي',
      icon: 'UserCircle',
      path: '/profile'
    }
  ];

  // Get menu items based on user role
  const getMenuItems = (): MenuItem[] => {
    // If user is admin, show all menu items
    if (user?.role === 'admin') {
      return allMenuItems;
    }

    // Department-specific items
    const departmentItems: Record<string, MenuItem[]> = {
      'waly': [
        {
          id: 'dashboard',
          title: 'لوحة التحكم',
          icon: 'LayoutDashboard',
          path: '/dashboard'
        }
      ],
      'sg': [
        {
          id: 'dashboard',
          title: 'لوحة التحكم',
          icon: 'LayoutDashboard',
          path: '/dashboard'
        }
      ],
      'daira': [
        {
          id: 'district',
          title: 'الدائرة',
          icon: 'Building2',
          path: '/district'
        }
      ],
      'secretariat': [
        {
          id: 'secretariat',
          title: 'الأمانة العامة',
          icon: 'Building',
          path: '/secretariat'
        }
      ],
      'agriculture': [
        {
          id: 'agriculture',
          title: 'مديرية الفلاحة',
          icon: 'Tractor',
          path: '/agriculture',
          children: [
            {
              id: 'areas',
              title: 'المحيطات',
              icon: 'Map',
              path: '/areas'
            },
            {
              id: 'decisions',
              title: 'القرارات',
              icon: 'FileText',
              path: '/decisions'
            },
            {
              id: 'beneficiaries',
              title: 'المستفيدين',
              icon: 'Users',
              path: '/agriculture'
            }
          ]
        }
      ],
      'survey': [
        {
          id: 'survey',
          title: 'مسح الأراضي',
          icon: 'MapPin',
          path: '/survey'
        }
      ],
      'properties': [
        {
          id: 'properties',
          title: 'أملاك الدولة',
          icon: 'Landmark',
          path: '/properties'
        }
      ]
    };

    // Add profile to all users
    const profileItem = {
      id: 'profile',
      title: 'الملف الشخصي',
      icon: 'UserCircle',
      path: '/profile'
    };

    // Return items based on user role
    if (user?.role && departmentItems[user.role]) {
      return [...departmentItems[user.role], profileItem];
    }

    // Default case - just return profile
    return [profileItem];
  };

  const menuItems = getMenuItems();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutDashboard': return <LayoutDashboard size={20} />;
      case 'Building2': return <Building2 size={20} />;
      case 'Tractor': return <Tractor size={20} />;
      case 'Users': return <Users size={20} />;
      case 'FileText': return <FileText size={20} />;
      case 'MapPin': return <MapPin size={20} />;
      case 'Landmark': return <Landmark size={20} />;
      case 'Wrench': return <Wrench size={20} />;
      case 'Building': return <Building size={20} />;
      case 'Map': return <Map size={20} />;
      case 'UserCircle': return <UserCircle size={20} />;
      case 'Settings': return <Settings size={20} />;
      case 'UserCog': return <UserCog size={20} />;
      default: return <LayoutDashboard size={20} />;
    }
  };

  const toggleDrawer = () => {
    setIsDrawerOpen(!isDrawerOpen);
  };

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuId) 
        ? prev.filter(id => id !== menuId)
        : [...prev, menuId]
    );
  };

  const isMenuExpanded = (menuId: string) => {
    return expandedMenus.includes(menuId);
  };

  const isActiveRoute = (path: string) => {
    return location.pathname === path;
  };

  const isActiveParent = (item: MenuItem) => {
    if (item.children) {
      return item.children.some(child => location.pathname === child.path);
    }
    return false;
  };

  const handleLogout = () => {
    logout();
  };

  // Overlay for mobile drawer
  const Overlay = () => (
    isDrawerOpen && isMobileView ? (
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-30 transition-opacity duration-300 ease-in-out"
        onClick={toggleDrawer}
      />
    ) : null
  );

  // Redirect to appropriate page based on role if on dashboard
  useEffect(() => {
    if (location.pathname === '/dashboard' && user?.role && user.role !== 'admin' && user.role !== 'waly' && user.role !== 'sg') {
      // Redirect to the appropriate page based on role
      const redirectMap: Record<string, string> = {
        'daira': '/district',
        'secretariat': '/secretariat',
        'agriculture': '/agriculture',
        'survey': '/survey',
        'properties': '/properties'
      };
      
      if (redirectMap[user.role]) {
        window.location.href = redirectMap[user.role];
      }
    }
  }, [location.pathname, user?.role]);

  return (
    <>
      {/* Mobile menu button */}
      <button 
        className="lg:hidden fixed top-4 right-4 z-50 bg-primary-600 text-white p-2 rounded-md shadow-md"
        onClick={toggleDrawer}
        aria-label="Toggle menu"
      >
        {isDrawerOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay for mobile */}
      <Overlay />

      {/* Sidebar */}
      <div 
        className={`fixed inset-y-0 right-0 transform ${isDrawerOpen || !isMobileView ? 'translate-x-0' : 'translate-x-full'} ${isCollapsed && !isMobileView ? 'w-20' : 'w-72'} bg-white shadow-xl transition-all duration-300 ease-in-out z-40 flex flex-col h-full overflow-hidden`}
      >
        <div className="flex flex-col h-full">
          <div className={`p-6 bg-gradient-to-r from-primary-700 to-primary-800 text-center ${isCollapsed && !isMobileView ? 'p-3' : ''}`}>
            <div className={`inline-flex items-center justify-center h-16 w-16 rounded-full bg-white/10 backdrop-blur-sm mb-4 ${isCollapsed && !isMobileView ? 'h-12 w-12 mb-2' : ''}`}>
              <Tractor size={isCollapsed && !isMobileView ? 24 : 32} className="text-white" />
            </div>
            {(!isCollapsed || isMobileView) && (
              <>
                <h1 className="text-xl font-bold text-white">إدارة المحيطات الفلاحية</h1>
                <p className="text-sm text-primary-100 mt-1">وزارة الفلاحة والتنمية الريفية</p>
              </>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto py-6 bg-gray-50">
            <nav className={`px-4 space-y-2 ${isCollapsed && !isMobileView ? 'px-2' : ''}`}>
              {menuItems.map((item) => (
                <div key={item.id}>
                  {item.children ? (
                    <div>
                      <button
                        onClick={() => toggleMenu(item.id)}
                        className={`flex items-center justify-between w-full px-4 py-3 text-sm rounded-lg transition-all ${
                          isActiveRoute(item.path) || isActiveParent(item)
                            ? 'bg-primary-100 text-primary-700 shadow-sm'
                            : 'text-gray-700 hover:bg-primary-50 hover:text-primary-600'
                        } ${isCollapsed && !isMobileView ? 'px-2 justify-center' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`${isActiveRoute(item.path) || isActiveParent(item) ? 'text-primary-600' : 'text-primary-500'}`}>
                            {getIcon(item.icon)}
                          </span>
                          {(!isCollapsed || isMobileView) && (
                            <span className="font-medium">{item.title}</span>
                          )}
                        </div>
                        {(!isCollapsed || isMobileView) && (
                          isMenuExpanded(item.id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                        )}
                      </button>
                      {isMenuExpanded(item.id) && (!isCollapsed || isMobileView) && (
                        <div className="mr-6 mt-1 space-y-1 border-r-2 border-primary-100 pr-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.id}
                              to={child.path}
                              className={`flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-all ${
                                isActiveRoute(child.path)
                                  ? 'bg-primary-100 text-primary-700 shadow-sm'
                                  : 'text-gray-700 hover:bg-primary-50 hover:text-primary-600'
                              }`}
                              onClick={() => isMobileView && setIsDrawerOpen(false)}
                            >
                              <span className={`${isActiveRoute(child.path) ? 'text-primary-600' : 'text-primary-500'}`}>
                                {getIcon(child.icon)}
                              </span>
                              <span className="font-medium">{child.title}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path}
                      className={`flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-all ${
                        isActiveRoute(item.path)
                          ? 'bg-primary-100 text-primary-700 shadow-sm'
                          : 'text-gray-700 hover:bg-primary-50 hover:text-primary-600'
                      } ${isCollapsed && !isMobileView ? 'px-2 justify-center' : ''}`}
                      onClick={() => isMobileView && setIsDrawerOpen(false)}
                    >
                      <span className={`${isActiveRoute(item.path) ? 'text-primary-600' : 'text-primary-500'}`}>
                        {getIcon(item.icon)}
                      </span>
                      {(!isCollapsed || isMobileView) && (
                        <span className="font-medium">{item.title}</span>
                      )}
                    </Link>
                  )}
                </div>
              ))}
            </nav>
          </div>
          
          <div className={`p-4 border-t border-gray-200 bg-gray-50 ${isCollapsed && !isMobileView ? 'p-2' : ''}`}>
            {(!isCollapsed || isMobileView) ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-sm">
                    <User size={20} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{user?.name || 'أحمد محمد'}</p>
                    <p className="text-xs text-gray-500 truncate">{user ? getRoleName(user.role) : 'مستخدم'}</p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-2 text-sm rounded-lg w-full text-red-600 hover:bg-red-50 transition-all"
                >
                  <LogOut size={18} />
                  <span className="font-medium">تسجيل الخروج</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-sm mb-2">
                  <User size={20} className="text-white" />
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-all"
                  title="تسجيل الخروج"
                >
                  <LogOut size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

// Function to get role name in Arabic
const getRoleName = (role: string): string => {
  switch (role) {
    case 'admin':
      return 'مدير النظام';
    case 'waly':
      return 'الوالي';
    case 'sg':
      return 'الأمين العام';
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

export default Sidebar;