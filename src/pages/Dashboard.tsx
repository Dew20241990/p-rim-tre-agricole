import React, { useState, useEffect, useRef } from 'react';
import StatCard from '../components/StatCard';
import { StatisticItem, SettlementItem, AdministrativeIssue } from '../types';
import { dashboardAPI, beneficiariesAPI } from '../services/api';
import SettlementDataTable from '../components/SettlementDataTable';
import KmlMap from '../components/KmlMap';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock3,
  Filter,
  Search,
  FileText,
  Map,
  AlertTriangle,
  FileCheck,
  FileX,
  MapPin,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Users,
  Book,
  ArrowUpRight,
  Download,
  Copy,
  CheckCircle,
  Printer
} from 'lucide-react';
import KMLConverter from '../components/KMLConverter';
import PrintableSettlementInfo from '../components/PrintableSettlementInfo';
import { useReactToPrint } from 'react-to-print';

const Dashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    area: '',
    decision: '',
    department: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('settlement');
  const [stats, setStats] = useState<StatisticItem[]>([]);
  const [settlementData, setSettlementData] = useState<SettlementItem[]>([]);
  const [administrativeIssues, setAdministrativeIssues] = useState<AdministrativeIssue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAreaName, setSelectedAreaName] = useState<string | null>(null);
  const [selectedAreaKmlUrl, setSelectedAreaKmlUrl] = useState<string | null>(null);
  const [showKmlModal, setShowKmlModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedSettlementId, setSelectedSettlementId] = useState<number | null>(null);
  const [selectedSettlementItem, setSelectedSettlementItem] = useState<SettlementItem | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [beneficiaryDetails, setBeneficiaryDetails] = useState<any>(null);
  const [loadingBeneficiaryDetails, setLoadingBeneficiaryDetails] = useState(false);
  
  const printableRef = useRef<HTMLDivElement>(null);
  
  // Fetch dashboard data on component mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        // Use Promise.all to fetch all data in parallel with proper error handling
        const [statsResponse, settlementResponse, issuesResponse] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getSettlementData(),
          dashboardAPI.getAdministrativeIssues()
        ]);

        if (statsResponse.success) setStats(statsResponse.data);
        if (settlementResponse.success) setSettlementData(settlementResponse.data);
        if (issuesResponse.success) setAdministrativeIssues(issuesResponse.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err instanceof Error ? err.message : 'حدث خطأ أثناء جلب البيانات');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  // Default stats if API fails or while loading
  const defaultStats: StatisticItem[] = [
    { title: 'مجموع المستفيدين', value: 0, icon: 'Users', color: 'blue' },
    { title: 'مستفيدي الامتياز', value: 0, icon: 'Users', color: 'green' },
    { title: 'مستفيدي الحيازة', value: 0, icon: 'Users', color: 'purple' },
    { title: 'محيطات الامتياز', value: 0, icon: 'Map', color: 'green' },
    { title: 'محيطات الحيازة', value: 0, icon: 'Map', color: 'indigo' },
    { title: 'قرارات الامتياز', value: 0, icon: 'FileText', color: 'blue' },
    { title: 'قرارات الحيازة', value: 0, icon: 'FileText', color: 'purple' },
    { title: 'إزالة الشرط الفاسخ', value: 0, icon: 'AlertCircle', color: 'yellow' },
    { title: 'العقود الإدارية', value: 0, icon: 'FileCheck', color: 'teal' },
    { title: 'الدفتر العقاري', value: 0, icon: 'Book', color: 'indigo' },
    { title: 'عقود إزالة الشرط الفاسخ', value: 0, icon: 'FileX', color: 'red' }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'مكتمل': return <CheckCircle2 size={16} className="text-primary-500" />;
      case 'معلق': return <Clock3 size={16} className="text-yellow-500" />;
      case 'مرفوض': return <XCircle size={16} className="text-red-500" />;
      case 'قيد المعالجة': return <Clock size={16} className="text-secondary-500" />;
      case 'جاري': return <TrendingUp size={16} className="text-secondary-500" />;
      default: return <AlertCircle size={16} className="text-gray-500" />;
    }
  };

  const getSeverityClass = (severity: string) => {
    switch (severity) {
      case 'مرتفع': return 'bg-red-100 text-red-800';
      case 'متوسط': return 'bg-yellow-100 text-yellow-800';
      case 'منخفض': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      area: '',
      decision: '',
      department: ''
    });
    setSearchTerm('');
  };

  const handleMapClick = (areaName: string, kmlUrl?: string) => {
    setSelectedAreaName(areaName);
    setSelectedAreaKmlUrl(kmlUrl || null);
    setShowKmlModal(true);
  };

  const handleConfirmSettlement = (id: number) => {
    const selectedItem = settlementData.find(item => item.id === id);
    if (selectedItem) {
      setSelectedSettlementItem(selectedItem);
      setSelectedSettlementId(id);
      setShowConfirmModal(true);
    }
  };

  const handlePrintInfo = async (item: SettlementItem) => {
    try {
      setLoadingBeneficiaryDetails(true);
      
      // Try to fetch real beneficiary data if we have a nationalId
      if (item.nationalId) {
        const response = await beneficiariesAPI.searchByNationalId(item.nationalId);
        if (response.success && response.data && response.data.length > 0) {
          const beneficiary = response.data[0];
          setBeneficiaryDetails(beneficiary);
          
          // Update the settlement item with real data
          const updatedItem = {
            ...item,
            firstName: beneficiary.firstName,
            lastName: beneficiary.lastName,
            birthDate: beneficiary.birthDate,
            birthPlace: beneficiary.birthPlace,
            residencePlace: beneficiary.residencePlace,
            fatherName: beneficiary.fatherName,
            motherName: beneficiary.motherName,
            motherLastName: beneficiary.motherLastName,
            maritalStatus: beneficiary.maritalStatus,
            plotNumber: beneficiary.plotNumber,
            plotArea: beneficiary.plotArea,
            // Keep the department statuses from the original item
          };
          
          setSelectedSettlementItem(updatedItem);
        } else {
          // If we can't find the beneficiary, just use the original item
          setSelectedSettlementItem(item);
        }
      } else {
        // If we don't have a nationalId, just use the original item
        setSelectedSettlementItem(item);
      }
      
      setShowPrintModal(true);
    } catch (error) {
      console.error('Error fetching beneficiary details:', error);
      // If there's an error, just use the original item
      setSelectedSettlementItem(item);
      setShowPrintModal(true);
    } finally {
      setLoadingBeneficiaryDetails(false);
    }
  };

  const confirmSettlement = async () => {
    if (selectedSettlementId === null) return;
    
    try {
      // Here you would call an API to confirm the settlement
      // For now, we'll just update the local state
      setSettlementData(prev => 
        prev.map(item => 
          item.id === selectedSettlementId 
            ? { ...item, status: 'مكتمل', progress: 100 } 
            : item
        )
      );
      
      // Close the modal
      setShowConfirmModal(false);
      setSelectedSettlementId(null);
    } catch (error) {
      console.error('Error confirming settlement:', error);
      // Handle error
    }
  };

  // Filter settlement data based on search and filters
  const filteredSettlementData = settlementData.filter(item => {
    // Search term filter
    const matchesSearch = 
      (item.beneficiary && item.beneficiary.toLowerCase().includes(searchTerm.toLowerCase())) || 
      (item.area && item.area.toLowerCase().includes(searchTerm.toLowerCase())) || 
      (item.decision && item.decision.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesArea = !filters.area || (item.area && item.area === filters.area);
    const matchesDecision = !filters.decision || (item.decision && item.decision === filters.decision);
    
    // For department filter, check if the specified department is not in 'معلق' status
    const matchesDepartment = !filters.department || 
      (filters.department && item.departments && 
       item.departments[filters.department as keyof typeof item.departments] && 
       item.departments[filters.department as keyof typeof item.departments].status !== 'معلق');
    
    return matchesSearch && matchesArea && matchesDecision && matchesDepartment;
  });

  // Filter administrative issues based on search
  const filteredAdminIssues = administrativeIssues.filter(issue => 
    issue.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
    issue.type.toLowerCase().includes(searchTerm.toLowerCase()) || 
    issue.affectedDecisions.some(decision => decision.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Handle print functionality
  const handlePrint = useReactToPrint({
    content: () => printableRef.current,
    documentTitle: `بطاقة معلومات - ${selectedSettlementItem?.beneficiary || 'مستفيد'}`,
    onAfterPrint: () => {
      setShowPrintModal(false);
      setSelectedSettlementItem(null);
      setBeneficiaryDetails(null);
    },
  });

  return (
    <div className="space-y-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">لوحة التحكم</h1>
        <p className="text-gray-600">مرحبًا بك في نظام التسوية العقارية للمحيطات في المنطقة الجنوبية لولاية خنشلة</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {defaultStats.slice(0, 8).map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
              <div className="flex items-center justify-between">
                <div>
                  <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                  <div className="h-6 bg-gray-300 rounded w-16"></div>
                </div>
                <div className="p-3 rounded-full bg-gray-200">
                  <div className="h-6 w-6 rounded-full bg-gray-300"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
          {stats.slice(0, 8).map((stat, index) => (
            <StatCard key={index} stat={stat} />
          ))}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-primary-50 to-secondary-50 p-6 border-b border-primary-100">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6">
            <div className="mb-4 md:mb-0">
              <h2 className="text-lg font-semibold text-gray-800">متابعة الإجراءات والتسوية</h2>
              <p className="text-sm text-gray-600">متابعة حالة الإجراءات في مختلف الإدارات</p>
            </div>
            
            <div className="flex space-x-2 rtl:space-x-reverse">
              <button 
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'settlement' ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
                onClick={() => setActiveTab('settlement')}
              >
                متابعة التسوية
              </button>
              <button 
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'issues' ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
                onClick={() => setActiveTab('issues')}
              >
                الإجراءات الإدارية
              </button>
              <button 
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'map' ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}
                onClick={() => setActiveTab('map')}
              >
                الخريطة
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              <span className="ml-3 text-lg text-gray-700">جاري تحميل البيانات...</span>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          ) : (
            <>
              {/* Settlement Tracking Tab */}
              {activeTab === 'settlement' && (
                <div className="overflow-x-auto">
                  {filteredSettlementData.length > 0 ? (
                    <SettlementDataTable 
                      data={filteredSettlementData}
                      onMapClick={handleMapClick}
                      onConfirmSettlement={handleConfirmSettlement}
                      onPrintInfo={handlePrintInfo}
                    />
                  ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                      <Search size={48} className="mx-auto text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-700 mb-2">لا توجد بيانات مطابقة لمعايير البحث</h3>
                      <p className="text-gray-500 max-w-md mx-auto">
                        حاول تغيير معايير البحث أو التصفية للعثور على البيانات المطلوبة
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Administrative Issues Tab */}
              {activeTab === 'issues' && (
                <div className="overflow-x-auto">
                  {filteredAdminIssues.length > 0 ? (
                    <table className="min-w-full divide-y divide-gray-200 shadow-sm rounded-lg overflow-hidden">
                      <thead className="bg-gradient-to-r from-primary-50 to-primary-100">
                        <tr>
                          <th scope="col" className="px-3 py-3 text-right text-xs font-medium text-primary-800 uppercase tracking-wider">
                            نوع الإجراء
                          </th>
                          <th scope="col" className="px-3 py-3 text-right text-xs font-medium text-primary-800 uppercase tracking-wider">
                            الوصف
                          </th>
                          <th scope="col" className="px-3 py-3 text-right text-xs font-medium text-primary-800 uppercase tracking-wider">
                            القرارات المتأثرة
                          </th>
                          <th scope="col" className="px-3 py-3 text-right text-xs font-medium text-primary-800 uppercase tracking-wider">
                            مستوى الخطورة
                          </th>
                          <th scope="col" className="px-3 py-3 text-right text-xs font-medium text-primary-800 uppercase tracking-wider">
                            الخريطة
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredAdminIssues.map((issue) => (
                          <tr key={issue.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-3 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                                  <AlertTriangle size={16} className="text-red-600" />
                                </div>
                                <div className="mr-3">
                                  <div className="text-sm font-medium text-gray-900">{issue.type}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-4 text-sm text-gray-500">
                              {issue.description}
                            </td>
                            <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div className="flex flex-wrap gap-1">
                                {issue.affectedDecisions.map((decision, index) => (
                                  <span key={index} className="px-2 py-1 bg-secondary-100 rounded-md text-xs text-secondary-800">
                                    {decision}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-3 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getSeverityClass(issue.severity)}`}>
                                {issue.severity}
                              </span>
                            </td>
                            <td className="px-3 py-4 whitespace-nowrap text-center">
                              <button
                                onClick={() => handleMapClick(issue.type, issue.mapUrl)}
                                className="inline-flex items-center text-primary-600 hover:text-primary-800 transition-colors"
                                title="عرض على الخريطة"
                              >
                                <MapPin size={16} className="ml-1" />
                                <span className="text-xs">عرض الخريطة</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                      <CheckCircle2 size={48} className="mx-auto text-primary-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-700 mb-2">لا توجد إجراءات إدارية حالياً</h3>
                      <p className="text-gray-500 max-w-md mx-auto">
                        لم يتم العثور على أي إجراءات إدارية تتطلب الانتباه في الوقت الحالي
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Map Tab */}
              {activeTab === 'map' && (
                <div className="overflow-x-auto">
                  <KmlMap 
                    areaName="المحيطات الفلاحية" 
                    description="عرض المحيطات الفلاحية في المنطقة الجنوبية لولاية خنشلة" 
                    kmlUrl="/dtn.kml"
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="flex items-center justify-between p-6 bg-gradient-to-r from-secondary-50 to-secondary-100 border-b border-secondary-100">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">إحصائيات إضافية</h2>
              <p className="text-sm text-gray-600">نظرة عامة على أداء النظام</p>
            </div>
            <BarChart3 size={20} className="text-secondary-500" />
          </div>
          
          <div className="p-6">
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary-500"></div>
                <span className="ml-3 text-gray-700">جاري تحميل البيانات...</span>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Additional stats cards */}
                <div className="grid grid-cols-2 gap-4">
                  {stats.slice(8).map((stat, index) => (
                    <div key={index + 8} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 text-white`}>
                          {getIcon(stat.icon)}
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">{stat.title}</p>
                          <p className="text-lg font-bold text-gray-800">{stat.value}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Quick links */}
                <div>
                  <h3 className="text-md font-medium text-gray-700 mb-3">روابط سريعة</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <a href="/areas" className="flex items-center justify-between p-3 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
                      <span className="text-sm font-medium text-primary-700">إدارة المحيطات</span>
                      <ArrowUpRight size={16} className="text-primary-500" />
                    </a>
                    <a href="/decisions" className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors">
                      <span className="text-sm font-medium text-secondary-700">إدارة القرارات</span>
                      <ArrowUpRight size={16} className="text-secondary-500" />
                    </a>
                    <a href="/agriculture" className="flex items-center justify-between p-3 bg-accent-50 rounded-lg hover:bg-accent-100 transition-colors">
                      <span className="text-sm font-medium text-accent-700">المستفيدين</span>
                      <ArrowUpRight size={16} className="text-accent-500" />
                    </a>
                    <a href="/district" className="flex items-center justify-between p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                      <span className="text-sm font-medium text-purple-700">محاضر الدائرة</span>
                      <ArrowUpRight size={16} className="text-purple-500" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="flex items-center justify-between p-6 bg-gradient-to-r from-primary-50 to-primary-100 border-b border-primary-100">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">معلومات النظام</h2>
              <p className="text-sm text-gray-600">معلومات عامة عن النظام</p>
            </div>
            <FileText size={20} className="text-primary-500" />
          </div>
          
          <div className="p-6">
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-md font-medium text-gray-800 mb-2">حول النظام</h3>
                <p className="text-sm text-gray-600 mb-2">
                  نظام إدارة المحيطات الفلاحية هو تطبيق ويب متكامل لإدارة المحيطات الفلاحية والمستفيدين والقرارات المتعلقة بها.
                </p>
                <p className="text-sm text-gray-600">
                  يوفر النظام واجهة سهلة الاستخدام لإدارة جميع جوانب المحيطات الفلاحية، بما في ذلك إدارة المحيطات، المستفيدين، القرارات، محاضر الدائرة، وإزالة الشرط الفاسخ.
                </p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-md font-medium text-gray-800 mb-2">إحصائيات النظام</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                      <Users size={16} className="text-primary-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">عدد المستخدمين</p>
                      <p className="text-sm font-medium">8 مستخدمين</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-secondary-100 flex items-center justify-center">
                      <Map size={16} className="text-secondary-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">عدد المحيطات</p>
                      <p className="text-sm font-medium">{stats.find(s => s.title === 'محيطات الامتياز')?.value || 0 + stats.find(s => s.title === 'محيطات الحيازة')?.value || 0} محيط</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-accent-100 flex items-center justify-center">
                      <FileText size={16} className="text-accent-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">عدد القرارات</p>
                      <p className="text-sm font-medium">{stats.find(s => s.title === 'قرارات الامتياز')?.value || 0 + stats.find(s => s.title === 'قرارات الحيازة')?.value || 0} قرار</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                      <Users size={16} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">عدد المستفيدين</p>
                      <p className="text-sm font-medium">{stats.find(s => s.title === 'مجموع المستفيدين')?.value || 0} مستفيد</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-md font-medium text-gray-800 mb-2">معلومات النسخة</h3>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-500">رقم الإصدار</p>
                    <p className="text-sm font-medium">1.0.0</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">تاريخ الإصدار</p>
                    <p className="text-sm font-medium">2025/04/10</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">آخر تحديث</p>
                    <p className="text-sm font-medium">{new Date().toLocaleDateString('ar-DZ')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KML Modal */}
      {showKmlModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-secondary-50 p-4 border-b border-secondary-100">
              <h2 className="text-xl font-bold text-gray-800">خريطة المحيطات الفلاحية</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowKmlModal(false)}
              >
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <KmlMap 
                areaName={selectedAreaName || "المحيطات الفلاحية"} 
                description={`عرض المحيطات الفلاحية في المنطقة الجنوبية لولاية خنشلة - ${selectedAreaName || ""}`} 
                kmlUrl={selectedAreaKmlUrl || undefined}
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirm Settlement Modal */}
      {showConfirmModal && selectedSettlementId !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-green-50 to-green-100 p-4 border-b border-green-100">
              <h2 className="text-xl font-bold text-gray-800">تأكيد التسوية</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setShowConfirmModal(false);
                  setSelectedSettlementId(null);
                }}
              >
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex items-center gap-3 text-green-600 mb-4">
                <CheckCircle size={24} />
                <h3 className="text-lg font-semibold">هل تريد تأكيد اكتمال التسوية؟</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                سيتم تأكيد اكتمال التسوية للمستفيد{' '}
                <span className="font-semibold">
                  {settlementData.find(item => item.id === selectedSettlementId)?.beneficiary}
                </span>
                . هذا الإجراء سيؤدي إلى تحديث حالة المستفيد في النظام.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  onClick={() => {
                    setShowConfirmModal(false);
                    setSelectedSettlementId(null);
                  }}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={confirmSettlement}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  <CheckCircle size={16} />
                  <span>تأكيد التسوية</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print Modal */}
      {showPrintModal && selectedSettlementItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-blue-100 p-4 border-b border-blue-100">
              <h2 className="text-xl font-bold text-gray-800">طباعة بطاقة المعلومات</h2>
              <div className="flex items-center gap-2">
                <button 
                  className="text-blue-600 hover:text-blue-800 bg-blue-50 p-2 rounded-full"
                  onClick={handlePrint}
                  title="طباعة"
                  disabled={loadingBeneficiaryDetails}
                >
                  <Printer size={20} />
                </button>
                <button 
                  className="text-gray-500 hover:text-gray-700"
                  onClick={() => {
                    setShowPrintModal(false);
                    setSelectedSettlementItem(null);
                    setBeneficiaryDetails(null);
                  }}
                >
                  <XCircle size={20} />
                </button>
              </div>
            </div>
            
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              {loadingBeneficiaryDetails ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                  <span className="ml-3 text-lg text-gray-700">جاري تحميل بيانات المستفيد...</span>
                </div>
              ) : (
                <div className="bg-white border border-gray-200 rounded-lg">
                  <PrintableSettlementInfo ref={printableRef} data={selectedSettlementItem} />
                </div>
              )}
              
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={loadingBeneficiaryDetails}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <Printer size={16} />
                  <span>طباعة</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden printable content */}
      <div className="hidden">
        {selectedSettlementItem && (
          <PrintableSettlementInfo ref={printableRef} data={selectedSettlementItem} />
        )}
      </div>
    </div>
  );
};

// Helper function to get icon for stat cards
const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'LayoutDashboard': return <LayoutDashboard size={18} />;
    case 'Map': return <Map size={18} />;
    case 'FileText': return <FileText size={18} />;
    case 'Users': return <Users size={18} />;
    case 'TrendingUp': return <TrendingUp size={18} />;
    case 'AlertCircle': return <AlertCircle size={18} />;
    case 'FileCheck': return <FileCheck size={18} />;
    case 'FileX': return <FileX size={18} />;
    case 'Book': return <Book size={18} />;
    default: return <LayoutDashboard size={18} />;
  }
};

export default Dashboard;