import React from 'react';
import { 
  LayoutDashboard, 
  Map, 
  FileText, 
  Users,
  TrendingUp,
  AlertCircle,
  FileCheck,
  FileX,
  Book
} from 'lucide-react';
import { StatisticItem } from '../types';

interface StatCardProps {
  stat: StatisticItem;
}

const StatCard: React.FC<StatCardProps> = ({ stat }) => {
  const getIcon = () => {
    switch (stat.icon) {
      case 'LayoutDashboard': return <LayoutDashboard size={24} />;
      case 'Map': return <Map size={24} />;
      case 'FileText': return <FileText size={24} />;
      case 'Users': return <Users size={24} />;
      case 'TrendingUp': return <TrendingUp size={24} />;
      case 'AlertCircle': return <AlertCircle size={24} />;
      case 'FileCheck': return <FileCheck size={24} />;
      case 'FileX': return <FileX size={24} />;
      case 'Book': return <Book size={24} />;
      default: return <LayoutDashboard size={24} />;
    }
  };

  const getColorClasses = () => {
    switch (stat.color) {
      case 'blue': return { bg: 'from-blue-500 to-blue-600', text: 'text-blue-50' };
      case 'green': return { bg: 'from-primary-500 to-primary-600', text: 'text-primary-50' };
      case 'purple': return { bg: 'from-purple-500 to-purple-600', text: 'text-purple-50' };
      case 'indigo': return { bg: 'from-indigo-500 to-indigo-600', text: 'text-indigo-50' };
      case 'yellow': return { bg: 'from-yellow-500 to-yellow-600', text: 'text-yellow-50' };
      case 'orange': return { bg: 'from-accent-500 to-accent-600', text: 'text-accent-50' };
      case 'red': return { bg: 'from-red-500 to-red-600', text: 'text-red-50' };
      case 'teal': return { bg: 'from-teal-500 to-teal-600', text: 'text-teal-50' };
      default: return { bg: 'from-gray-500 to-gray-600', text: 'text-gray-50' };
    }
  };

  const { bg, text } = getColorClasses();

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all transform hover:scale-[1.02] duration-300">
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
          </div>
          <div className={`p-3 rounded-full bg-gradient-to-br ${bg}`}>
            <span className={text}>{getIcon()}</span>
          </div>
        </div>
      </div>
      <div className={`h-1 bg-gradient-to-r ${bg}`}></div>
    </div>
  );
};

export default StatCard;