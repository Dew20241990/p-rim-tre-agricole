import React, { useState, useEffect } from 'react';
import { User, Plus, Edit, Trash2, X, Eye, EyeOff, AlertTriangle, Check, Search, Shield, Key, UserPlus, UserCog, UserX, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface UserData {
  id: string;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  is_active: boolean;
  last_login?: string;
}

const AdminUsers: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    role: '',
    status: ''
  });
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  
  // Form states
  const [newUser, setNewUser] = useState({
    username: '',
    name: '',
    email: '',
    phone: '',
    role: 'daira',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Check if user is admin, if not redirect
  useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  // Fetch users on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        
        // In a real app, you would fetch users from an API
        // For now, we'll use mock data
        const mockUsers: UserData[] = [
          {
            id: '1',
            username: 'admin',
            name: 'مدير النظام',
            email: 'admin@example.com',
            role: 'admin',
            is_active: true,
            last_login: '2025-04-10 10:30:00'
          },
          {
            id: '2',
            username: 'waly',
            name: 'الوالي',
            email: 'waly@example.com',
            role: 'waly',
            is_active: true,
            last_login: '2025-04-09 14:15:00'
          },
          {
            id: '3',
            username: 'sg',
            name: 'الأمين العام',
            email: 'sg@example.com',
            role: 'sg',
            is_active: true,
            last_login: '2025-04-08 09:45:00'
          },
          {
            id: '4',
            username: 'daira',
            name: 'مدير الدائرة',
            email: 'daira@example.com',
            role: 'daira',
            is_active: true,
            last_login: '2025-04-07 11:20:00'
          },
          {
            id: '5',
            username: 'secretariat',
            name: 'مدير الأمانة العامة',
            email: 'secretariat@example.com',
            role: 'secretariat',
            is_active: true,
            last_login: '2025-04-06 16:30:00'
          },
          {
            id: '6',
            username: 'agriculture',
            name: 'مدير الفلاحة',
            email: 'agriculture@example.com',
            role: 'agriculture',
            is_active: true,
            last_login: '2025-04-05 13:10:00'
          },
          {
            id: '7',
            username: 'survey',
            name: 'مدير مسح الأراضي',
            email: 'survey@example.com',
            role: 'survey',
            is_active: true,
            last_login: '2025-04-04 10:45:00'
          },
          {
            id: '8',
            username: 'properties',
            name: 'مدير أملاك الدولة',
            email: 'properties@example.com',
            role: 'properties',
            is_active: true,
            last_login: '2025-04-03 15:20:00'
          },
          {
            id: '9',
            username: 'inactive_user',
            name: 'مستخدم غير نشط',
            email: 'inactive@example.com',
            role: 'daira',
            is_active: false,
            last_login: '2025-03-15 09:30:00'
          }
        ];
        
        setUsers(mockUsers);
      } catch (err) {
        console.error('Error fetching users:', err);
        setError('حدث خطأ أثناء جلب بيانات المستخدمين');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUsers();
  }, []);

  // Filter users based on search term and filters
  const filteredUsers = users.filter(user => {
    // Search term filter
    const matchesSearch = 
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Role filter
    const matchesRole = !filters.role || user.role === filters.role;
    
    // Status filter
    const matchesStatus = !filters.status || 
      (filters.status === 'active' && user.is_active) || 
      (filters.status === 'inactive' && !user.is_active);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      role: '',
      status: ''
    });
    setSearchTerm('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewUser(prev => ({ ...prev, [name]: value }));
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setLoading(true);
    
    try {
      // Validate form
      if (!newUser.username || !newUser.name || !newUser.email || !newUser.role || !newUser.password) {
        throw new Error('جميع الحقول المطلوبة يجب أن تكون موجودة');
      }
      
      if (newUser.password !== newUser.confirmPassword) {
        throw new Error('كلمات المرور غير متطابقة');
      }
      
      if (newUser.password.length < 8) {
        throw new Error('يجب أن تكون كلمة المرور 8 أحرف على الأقل');
      }
      
      // Check if username already exists
      if (users.some(u => u.username === newUser.username)) {
        throw new Error('اسم المستخدم موجود بالفعل');
      }
      
      // In a real app, you would call an API to create the user
      // For now, we'll just update the local state
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newUserData: UserData = {
        id: Date.now().toString(),
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        is_active: true,
        last_login: undefined
      };
      
      setUsers(prev => [...prev, newUserData]);
      setFormSuccess('تم إنشاء المستخدم بنجاح');
      
      // Reset form
      setNewUser({
        username: '',
        name: '',
        email: '',
        phone: '',
        role: 'daira',
        password: '',
        confirmPassword: ''
      });
      
      // Close modal after a delay
      setTimeout(() => {
        setShowAddModal(false);
        setFormSuccess('');
      }, 2000);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء المستخدم');
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    
    setFormError('');
    setFormSuccess('');
    setLoading(true);
    
    try {
      // Validate form
      if (!newUser.name || !newUser.email || !newUser.role) {
        throw new Error('جميع الحقول المطلوبة يجب أن تكون موجودة');
      }
      
      // In a real app, you would call an API to update the user
      // For now, we'll just update the local state
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUsers(prev => prev.map(u => 
        u.id === selectedUser.id 
          ? { 
              ...u, 
              name: newUser.name, 
              email: newUser.email, 
              phone: newUser.phone, 
              role: newUser.role,
              is_active: true
            } 
          : u
      ));
      
      setFormSuccess('تم تحديث المستخدم بنجاح');
      
      // Close modal after a delay
      setTimeout(() => {
        setShowEditModal(false);
        setSelectedUser(null);
        setFormSuccess('');
      }, 2000);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'حدث خطأ أثناء تحديث المستخدم');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    
    setLoading(true);
    
    try {
      // In a real app, you would call an API to delete the user
      // For now, we'll just update the local state
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUsers(prev => prev.filter(u => u.id !== selectedUser.id));
      
      // Close modal
      setShowDeleteModal(false);
      setSelectedUser(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'حدث خطأ أثناء حذف المستخدم');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    
    setFormError('');
    setFormSuccess('');
    setLoading(true);
    
    try {
      // Validate form
      if (!newPassword) {
        throw new Error('كلمة المرور الجديدة مطلوبة');
      }
      
      if (newPassword !== confirmNewPassword) {
        throw new Error('كلمات المرور غير متطابقة');
      }
      
      if (newPassword.length < 8) {
        throw new Error('يجب أن تكون كلمة المرور 8 أحرف على الأقل');
      }
      
      // In a real app, you would call an API to reset the password
      // For now, we'll just simulate success
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setFormSuccess('تم إعادة تعيين كلمة المرور بنجاح');
      
      // Reset form
      setNewPassword('');
      setConfirmNewPassword('');
      
      // Close modal after a delay
      setTimeout(() => {
        setShowResetPasswordModal(false);
        setSelectedUser(null);
        setFormSuccess('');
      }, 2000);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'حدث خطأ أثناء إعادة تعيين كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      // In a real app, you would call an API to toggle the user status
      // For now, we'll just update the local state
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setUsers(prev => prev.map(u => 
        u.id === userId 
          ? { ...u, is_active: !currentStatus } 
          : u
      ));
    } catch (err) {
      console.error('Error toggling user status:', err);
      setError('حدث خطأ أثناء تغيير حالة المستخدم');
    }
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

  // Function to get role color
  const getRoleColor = (role: string): string => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'waly':
        return 'bg-purple-100 text-purple-800';
      case 'sg':
        return 'bg-indigo-100 text-indigo-800';
      case 'daira':
        return 'bg-blue-100 text-blue-800';
      case 'secretariat':
        return 'bg-cyan-100 text-cyan-800';
      case 'agriculture':
        return 'bg-green-100 text-green-800';
      case 'survey':
        return 'bg-yellow-100 text-yellow-800';
      case 'properties':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // If user is not admin, don't render the page
  if (user && user.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg max-w-md text-center">
          <AlertTriangle size={48} className="mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-bold mb-2">غير مصرح بالوصول</h2>
          <p className="mb-4">ليس لديك صلاحية للوصول إلى هذه الصفحة. فقط مدير النظام يمكنه الوصول إلى إدارة المستخدمين.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
          >
            العودة إلى لوحة التحكم
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">إدارة المستخدمين</h1>
        <p className="text-gray-600">إدارة حسابات المستخدمين وصلاحياتهم في النظام</p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div className="mb-4 md:mb-0">
          <h2 className="text-lg font-semibold text-gray-800">المستخدمون</h2>
          <p className="text-sm text-gray-600">إدارة حسابات المستخدمين في النظام</p>
        </div>
        
        <button 
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors shadow-sm"
          onClick={() => {
            setNewUser({
              username: '',
              name: '',
              email: '',
              phone: '',
              role: 'daira',
              password: '',
              confirmPassword: ''
            });
            setFormError('');
            setFormSuccess('');
            setShowAddModal(true);
          }}
        >
          <UserPlus size={16} />
          <span>إضافة مستخدم جديد</span>
        </button>
      </div>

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
              placeholder="البحث عن مستخدم..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button 
            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg hover:bg-gray-200 transition-colors shadow-sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            <span>تصفية</span>
            {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-gray-50 p-4 rounded-lg mb-4 animate-fadeIn">
            <h3 className="text-md font-medium text-gray-700 mb-3">خيارات التصفية المتقدمة</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الدور</label>
                <select
                  name="role"
                  value={filters.role}
                  onChange={handleFilterChange}
                  className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                >
                  <option value="">جميع الأدوار</option>
                  <option value="admin">مدير النظام</option>
                  <option value="waly">الوالي</option>
                  <option value="sg">الأمين العام</option>
                  <option value="daira">مدير الدائرة</option>
                  <option value="secretariat">مدير الأمانة العامة</option>
                  <option value="agriculture">مدير الفلاحة</option>
                  <option value="survey">مدير مسح الأراضي</option>
                  <option value="properties">مدير أملاك الدولة</option>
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
                  <option value="active">نشط</option>
                  <option value="inactive">غير نشط</option>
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

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المستخدم
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  البريد الإلكتروني
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الدور
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  آخر تسجيل دخول
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الحالة
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
                      <span className="mr-2">جاري تحميل البيانات...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white">
                          <User size={20} />
                        </div>
                        <div className="mr-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleColor(user.role)}`}>
                        {getRoleName(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.last_login || 'لم يسجل الدخول بعد'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setNewUser({
                              username: user.username,
                              name: user.name,
                              email: user.email,
                              phone: user.phone || '',
                              role: user.role,
                              password: '',
                              confirmPassword: ''
                            });
                            setFormError('');
                            setFormSuccess('');
                            setShowEditModal(true);
                          }}
                          className="text-yellow-600 hover:text-yellow-900 transition-colors"
                          title="تعديل"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setNewPassword('');
                            setConfirmNewPassword('');
                            setFormError('');
                            setFormSuccess('');
                            setShowResetPasswordModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          title="إعادة تعيين كلمة المرور"
                        >
                          <Key size={16} />
                        </button>
                        <button
                          onClick={() => handleToggleUserStatus(user.id, user.is_active)}
                          className={`${
                            user.is_active 
                              ? 'text-orange-600 hover:text-orange-900' 
                              : 'text-green-600 hover:text-green-900'
                          } transition-colors`}
                          title={user.is_active ? 'تعطيل' : 'تفعيل'}
                          disabled={user.username === 'admin'} // Prevent disabling the main admin
                        >
                          {user.is_active ? <UserX size={16} /> : <UserCog size={16} />}
                        </button>
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowDeleteModal(true);
                          }}
                          className="text-red-600 hover:text-red-900 transition-colors"
                          title="حذف"
                          disabled={user.username === 'admin'} // Prevent deleting the main admin
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                    لا توجد بيانات مطابقة لمعايير البحث
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-primary-50 to-primary-100 p-4 border-b border-primary-100">
              <h2 className="text-xl font-bold text-gray-800">إضافة مستخدم جديد</h2>
              <button 
                className="text-gray-500 hover:text-gray-700 transition-colors"
                onClick={() => setShowAddModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="p-6">
              {formError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
                  <AlertTriangle size={18} />
                  <span className="text-sm">{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center gap-2 text-green-700">
                  <Check size={18} />
                  <span className="text-sm">{formSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    اسم المستخدم <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={newUser.username}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="أدخل اسم المستخدم"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    الاسم الكامل <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={newUser.name}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="أدخل الاسم الكامل"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    البريد الإلكتروني <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={newUser.email}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="أدخل البريد الإلكتروني"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    رقم الهاتف
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={newUser.phone}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="أدخل رقم الهاتف"
                  />
                </div>
                
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    الدور <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="role"
                    name="role"
                    value={newUser.role}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                    <option value="admin">مدير النظام</option>
                    <option value="waly">الوالي</option>
                    <option value="sg">الأمين العام</option>
                    <option value="daira">مدير الدائرة</option>
                    <option value="secretariat">مدير الأمانة العامة</option>
                    <option value="agriculture">مدير الفلاحة</option>
                    <option value="survey">مدير مسح الأراضي</option>
                    <option value="properties">مدير أملاك الدولة</option>
                  </select>
                </div>
                
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      value={newUser.password}
                      onChange={handleInputChange}
                      className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل كلمة المرور"
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 left-0 flex items-center pl-3"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={18} className="text-gray-400" /> : <Eye size={18} className="text-gray-400" />}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">يجب أن تكون كلمة المرور 8 أحرف على الأقل</p>
                </div>
                
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    تأكيد كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={newUser.confirmPassword}
                      onChange={handleInputChange}
                      className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أعد إدخال كلمة المرور"
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 left-0 flex items-center pl-3"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff size={18} className="text-gray-400" /> : <Eye size={18} className="text-gray-400" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
                <div className="flex items-center gap-2 text-yellow-800 mb-2">
                  <Shield size={18} />
                  <h3 className="font-medium">معلومات الصلاحيات</h3>
                </div>
                <p className="text-sm text-yellow-700">
                  سيتم منح المستخدم الصلاحيات بناءً على الدور المحدد. تأكد من اختيار الدور المناسب للمستخدم.
                </p>
                <ul className="mt-2 text-sm text-yellow-700 list-disc list-inside">
                  <li>مدير النظام: جميع الصلاحيات</li>
                  <li>الوالي: عرض لوحة التحكم والتقارير</li>
                  <li>الأمين العام: عرض لوحة التحكم والتقارير</li>
                  <li>مدير الدائرة: إدارة محاضر الدائرة</li>
                  <li>مدير الأمانة العامة: إدارة التحقق من الوثائق</li>
                  <li>مدير الفلاحة: إدارة المحيطات والمستفيدين والقرارات</li>
                  <li>مدير مسح الأراضي: إدارة CC4 والدفتر العقاري</li>
                  <li>مدير أملاك الدولة: إدارة العقود الإدارية وعقود إزالة الشرط الفاسخ</li>
                </ul>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                  onClick={() => setShowAddModal(false)}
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
                      <span>جاري الإضافة...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} />
                      <span>إضافة المستخدم</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-yellow-50 to-yellow-100 p-4 border-b border-yellow-100">
              <h2 className="text-xl font-bold text-gray-800">تعديل المستخدم</h2>
              <button 
                className="text-gray-500 hover:text-gray-700 transition-colors"
                onClick={() => setShowEditModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleEditUser} className="p-6">
              {formError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
                  <AlertTriangle size={18} />
                  <span className="text-sm">{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center gap-2 text-green-700">
                  <Check size={18} />
                  <span className="text-sm">{formSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    اسم المستخدم
                  </label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={newUser.username}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-100 focus:ring-primary-500 focus:border-primary-500"
                    disabled
                  />
                  <p className="mt-1 text-xs text-gray-500">لا يمكن تغيير اسم المستخدم</p>
                </div>
                
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    الاسم الكامل <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={newUser.name}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="أدخل الاسم الكامل"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    البريد الإلكتروني <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={newUser.email}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="أدخل البريد الإلكتروني"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    رقم الهاتف
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={newUser.phone}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="أدخل رقم الهاتف"
                  />
                </div>
                
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    الدور <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="role"
                    name="role"
                    value={newUser.role}
                    onChange={handleInputChange}
                    className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                    required
                    disabled={selectedUser.username === 'admin'} // Prevent changing admin role
                  >
                    <option value="admin">مدير النظام</option>
                    <option value="waly">الوالي</option>
                    <option value="sg">الأمين العام</option>
                    <option value="daira">مدير الدائرة</option>
                    <option value="secretariat">مدير الأمانة العامة</option>
                    <option value="agriculture">مدير الفلاحة</option>
                    <option value="survey">مدير مسح الأراضي</option>
                    <option value="properties">مدير أملاك الدولة</option>
                  </select>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
                <div className="flex items-center gap-2 text-blue-800 mb-2">
                  <Shield size={18} />
                  <h3 className="font-medium">معلومات الصلاحيات</h3>
                </div>
                <p className="text-sm text-blue-700">
                  لتغيير كلمة المرور، استخدم خيار "إعادة تعيين كلمة المرور" من قائمة الإجراءات.
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                  onClick={() => setShowEditModal(false)}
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
                      <UserCog size={16} />
                      <span>تحديث المستخدم</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPasswordModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-blue-100 p-4 border-b border-blue-100">
              <h2 className="text-xl font-bold text-gray-800">إعادة تعيين كلمة المرور</h2>
              <button 
                className="text-gray-500 hover:text-gray-700 transition-colors"
                onClick={() => setShowResetPasswordModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleResetPassword} className="p-6">
              {formError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-700">
                  <AlertTriangle size={18} />
                  <span className="text-sm">{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center gap-2 text-green-700">
                  <Check size={18} />
                  <span className="text-sm">{formSuccess}</span>
                </div>
              )}

              <div className="mb-4">
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedUser.name}</p>
                      <p className="text-xs text-gray-500">{selectedUser.username}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    كلمة المرور الجديدة <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="newPassword"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أدخل كلمة المرور الجديدة"
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 left-0 flex items-center pl-3"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={18} className="text-gray-400" /> : <Eye size={18} className="text-gray-400" />}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">يجب أن تكون كلمة المرور 8 أحرف على الأقل</p>
                </div>
                
                <div>
                  <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    تأكيد كلمة المرور الجديدة <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmNewPassword"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="block w-full p-2.5 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="أعد إدخال كلمة المرور الجديدة"
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 left-0 flex items-center pl-3"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff size={18} className="text-gray-400" /> : <Eye size={18} className="text-gray-400" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mt-6 mb-6">
                <div className="flex items-center gap-2 text-yellow-800">
                  <AlertTriangle size={18} />
                  <p className="text-sm font-medium">تنبيه أمان</p>
                </div>
                <p className="text-sm text-yellow-700 mt-1">
                  سيتم إعادة تعيين كلمة المرور للمستخدم. تأكد من استخدام كلمة مرور قوية وآمنة.
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                  onClick={() => setShowResetPasswordModal(false)}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 shadow-sm"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>جاري التحديث...</span>
                    </>
                  ) : (
                    <>
                      <Key size={16} />
                      <span>إعادة تعيين كلمة المرور</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {showDeleteModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-red-50 to-red-100 p-4 border-b border-red-100">
              <h2 className="text-xl font-bold text-gray-800">تأكيد حذف المستخدم</h2>
              <button 
                className="text-gray-500 hover:text-gray-700 transition-colors"
                onClick={() => setShowDeleteModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex items-center gap-3 text-red-600 mb-4">
                <AlertTriangle size={24} />
                <h3 className="text-lg font-semibold">هل أنت متأكد من حذف هذا المستخدم؟</h3>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white">
                    <User size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{selectedUser.name}</p>
                    <p className="text-xs text-gray-500">{selectedUser.username}</p>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 mb-6">
                سيتم حذف المستخدم نهائيًا من النظام. هذا الإجراء لا يمكن التراجع عنه.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 shadow-sm"
                  onClick={() => setShowDeleteModal(false)}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleDeleteUser}
                  disabled={loading || selectedUser.username === 'admin'} // Prevent deleting the main admin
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
    </div>
  );
};

export default AdminUsers;