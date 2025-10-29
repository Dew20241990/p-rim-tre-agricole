import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, LogIn, AlertCircle, Building, Tractor } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();

  // If already authenticated, redirect to appropriate page
  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect based on role
      switch (user.role) {
        case 'admin':
        case 'waly':
        case 'sg':
          navigate('/dashboard');
          break;
        case 'daira':
          navigate('/district');
          break;
        case 'secretariat':
          navigate('/secretariat');
          break;
        case 'agriculture':
          navigate('/agriculture');
          break;
        case 'survey':
          navigate('/survey');
          break;
        case 'properties':
          navigate('/properties');
          break;
        default:
          navigate('/dashboard');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(username, password);
      // Navigation will be handled by the useEffect above
    } catch (err) {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 mb-6 shadow-lg">
            <Tractor size={48} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">إدارة المحيطات الفلاحية</h1>
          <p className="text-gray-600 mt-2 text-lg">وزارة الفلاحة والتنمية الريفية</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all hover:scale-[1.01]">
          <div className="p-8 bg-gradient-to-r from-primary-50 to-secondary-50 border-b border-primary-100">
            <div className="flex items-center gap-3">
              <Building className="h-8 w-8 text-primary-600" />
              <div>
                <h2 className="text-2xl font-bold text-gray-800">تسجيل الدخول</h2>
                <p className="text-sm text-gray-600 mt-1">أدخل بيانات الاعتماد الخاصة بك للوصول إلى لوحة التحكم</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-r-4 border-red-500 rounded-md flex items-center gap-3 text-red-700 animate-fadeIn">
                <div className="bg-red-100 p-2 rounded-full">
                  <AlertCircle size={20} />
                </div>
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                  اسم المستخدم
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <User size={18} className="text-gray-400" />
                  </div>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="block w-full p-3 pr-10 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 transition-all"
                    placeholder="أدخل اسم المستخدم"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  كلمة المرور
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <Lock size={18} className="text-gray-400" />
                  </div>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full p-3 pr-10 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary-500 focus:border-primary-500 transition-all"
                    placeholder="أدخل كلمة المرور"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember"
                    type="checkbox"
                    className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <label htmlFor="remember" className="mr-2 text-sm text-gray-600">
                    تذكرني
                  </label>
                </div>
                <a href="#" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                  نسيت كلمة المرور؟
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-medium py-3 px-4 rounded-lg transition-all focus:outline-none focus:ring-4 focus:ring-primary-300 disabled:opacity-70 shadow-md hover:shadow-lg"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    جاري تسجيل الدخول...
                  </>
                ) : (
                  <>
                    <LogIn size={20} />
                    تسجيل الدخول
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            © {new Date().getFullYear()} إدارة المحيطات الفلاحية - جميع الحقوق محفوظة
          </p>
          <div className="flex justify-center gap-4 mt-3">
            <a href="#" className="text-xs text-gray-500 hover:text-primary-600 transition-colors">سياسة الخصوصية</a>
            <a href="#" className="text-xs text-gray-500 hover:text-primary-600 transition-colors">شروط الاستخدام</a>
            <a href="#" className="text-xs text-gray-500 hover:text-primary-600 transition-colors">اتصل بنا</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;