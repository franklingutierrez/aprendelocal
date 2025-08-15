
import React, { useState, useMemo } from 'react';
import { ContentItem, ContentType } from '../types';
import { InfographicIcon, ManualIcon, PresentationIcon, WebsiteIcon, FormIcon, ExamIcon, SurveyIcon, StudyMaterialIcon, ResourceIcon, LockClosedIcon, LockOpenIcon } from './icons';

interface ContentCardProps {
  item: ContentItem;
  isTeacherView: boolean;
  onDelete?: (itemId: string) => void;
}

const ContentTypeIcon: React.FC<{ type: ContentType }> = ({ type }) => {
  const icons: { [key in ContentType]: React.ReactNode } = {
    [ContentType.INFOGRAPHIC]: <InfographicIcon />,
    [ContentType.MANUAL]: <ManualIcon />,
    [ContentType.PRESENTATION]: <PresentationIcon />,
    [ContentType.WEBSITE]: <WebsiteIcon />,
    [ContentType.FORM]: <FormIcon />,
    [ContentType.EXAM]: <ExamIcon />,
    [ContentType.SURVEY]: <SurveyIcon />,
    [ContentType.STUDY_MATERIAL]: <StudyMaterialIcon />,
    [ContentType.RESOURCE]: <ResourceIcon />,
  };
  return <div className="text-sky-500">{icons[type]}</div>;
};

export const ContentCard: React.FC<ContentCardProps> = ({ item, isTeacherView, onDelete }) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState('');

  const requiresPassword = !!item.password;

  const handleViewContent = () => {
    const blob = new Blob([item.htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    // URL.revokeObjectURL(url); // Can't revoke immediately, new tab needs it
  };

  const handleUnlockAttempt = () => {
    if (passwordInput === item.password) {
      setIsUnlocked(true);
      setError('');
      handleViewContent();
    } else {
      setError('Incorrect password. Please try again.');
    }
  };

  const formattedDate = useMemo(() => new Date(item.createdAt).toLocaleDateString(), [item.createdAt]);

  const cardContent = (
    <>
      <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
              <ContentTypeIcon type={item.type} />
              <span className="bg-sky-100 text-sky-800 text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full">{item.type}</span>
          </div>
          <div className="flex items-center text-xs text-slate-500">
              {requiresPassword ? <LockClosedIcon /> : <LockOpenIcon />}
              <span className="ml-1">{requiresPassword ? 'Locked' : 'Open'}</span>
          </div>
      </div>
      <h3 className="text-xl font-bold text-slate-800 mt-2 truncate">{item.title}</h3>
      <p className="text-slate-600 text-sm mt-1 h-10 overflow-hidden">{item.description || 'No description provided.'}</p>
      <div className="text-xs text-slate-400 mt-2">Added: {formattedDate}</div>
    </>
  );

  const renderStudentView = () => {
    if (!requiresPassword) {
      return (
        <button onClick={handleViewContent} className="w-full text-left p-4 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
          {cardContent}
        </button>
      );
    }

    if (isUnlocked) {
        return (
             <button onClick={handleViewContent} className="w-full text-left p-4 bg-green-50 rounded-xl shadow-md ring-2 ring-green-500">
                {cardContent}
                <p className="mt-2 text-sm font-semibold text-green-700">Unlocked! Click again to view.</p>
             </button>
        );
    }
    
    return (
      <div className="p-4 bg-white rounded-xl shadow-md">
        {cardContent}
        <div className="mt-4">
          <p className="text-sm font-medium text-slate-700 mb-2">This content is password protected.</p>
          <div className="flex space-x-2">
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleUnlockAttempt()}
              placeholder="Enter password"
              className="flex-grow px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500"
            />
            <button onClick={handleUnlockAttempt} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700">
              Unlock
            </button>
          </div>
          {error && <p className="text-red-600 text-xs mt-2">{error}</p>}
        </div>
      </div>
    );
  };
  
  const renderTeacherView = () => (
     <div className="p-4 bg-white rounded-xl shadow-md flex flex-col h-full">
        <div className="flex-grow">
          {cardContent}
          {item.password && <p className="text-xs text-slate-500 mt-2">Password: <span className="font-mono bg-slate-200 px-1 rounded">{item.password}</span></p>}
        </div>
        <div className="mt-4 flex justify-end space-x-2 border-t pt-3">
          <button onClick={handleViewContent} className="px-3 py-1 text-sm bg-sky-500 text-white rounded hover:bg-sky-600">View</button>
          {onDelete && (
            <button onClick={() => onDelete(item.id)} className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700">Delete</button>
          )}
        </div>
      </div>
  );

  return isTeacherView ? renderTeacherView() : renderStudentView();
};
