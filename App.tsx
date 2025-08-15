
import React, { useState, useEffect } from 'react';
import { Subject, ContentItem, ContentType } from './types';
import { getSubjects, saveSubjects } from './services/storageService';
import { ContentCard } from './components/ContentCard';
import { UploadContentModal } from './components/UploadContentModal';

// --- Hardcoded Credentials (Simulating .env for this offline app) ---
const USER_CREDENTIALS = {
  math_teacher: { password: 'password123', subjectId: 'math' },
  science_teacher: { password: 'password123', subjectId: 'science' },
  history_teacher: { password: 'password123', subjectId: 'history' },
  religion_teacher: { password: 'password123', subjectId: 'religion' },
  art_teacher: { password: 'password123', subjectId: 'art' },
};

const INITIAL_SUBJECTS: Subject[] = [
  { id: 'math', name: 'Matematica', headerImage: 'https://picsum.photos/1200/300?random=1', content: [] },
  { id: 'science', name: 'Ciencia', headerImage: 'https://picsum.photos/1200/300?random=2', content: [] },
  { id: 'history', name: 'Comunicacion', headerImage: 'https://picsum.photos/1200/300?random=3', content: [] },
  { id: 'religion', name: 'Religion', headerImage: 'https://picsum.photos/1200/300?random=4', content: [] },
  { id: 'art', name: 'Arte & Culture', headerImage: 'https://picsum.photos/1200/300?random=5', content: [] },
];
// --- End Credentials ---


const LoginPage: React.FC<{ onLogin: (subjectId: string) => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = USER_CREDENTIALS[username as keyof typeof USER_CREDENTIALS];
    if (user && user.password === password) {
      onLogin(user.subjectId);
    } else {
      setError('Invalid username or password.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-sm">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-6">Teacher Login</h2>
        <form onSubmit={handleLogin} className="space-y-6">
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-slate-700">Username</label>
            <input type="text" id="username" value={username} onChange={e => setUsername(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500" />
          </div>
          <div>
            <label htmlFor="password-login" className="block text-sm font-medium text-slate-700">Password</label>
            <input type="password" id="password-login" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500" />
          </div>
          <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500">
            Log In
          </button>
        </form>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loggedInSubjectId, setLoggedInSubjectId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeSubject, setActiveSubject] = useState<Subject | null>(null);

  useEffect(() => {
    const storedSubjects = getSubjects();
    if (storedSubjects.length === 0) {
      // Initialize with default data if localStorage is empty
      saveSubjects(INITIAL_SUBJECTS);
      setSubjects(INITIAL_SUBJECTS);
    } else {
      // Merge initial subjects with stored subjects to handle app updates.
      // This ensures new subjects from the code are added without deleting existing ones.
      const updatedSubjects = [...storedSubjects];
      const storedSubjectIds = new Set(storedSubjects.map(s => s.id));
      
      INITIAL_SUBJECTS.forEach(initialSubject => {
        if (!storedSubjectIds.has(initialSubject.id)) {
          updatedSubjects.push(initialSubject);
          storedSubjectIds.add(initialSubject.id);
        }
      });
      
      // If we added new subjects, save the updated list
      if (updatedSubjects.length > storedSubjects.length) {
          saveSubjects(updatedSubjects);
      }
      
      setSubjects(updatedSubjects);
    }
  }, []);

  const handleLogin = (subjectId: string) => {
    if (subjectId === 'login') {
        setLoggedInSubjectId('login-form');
        return;
    }
    setLoggedInSubjectId(subjectId);
  };

  const handleLogout = () => {
    setLoggedInSubjectId(null);
  };
  
  const updateSubjects = (newSubjects: Subject[]) => {
      setSubjects(newSubjects);
      saveSubjects(newSubjects);
  }

  const handleSaveContent = (newItemData: Omit<ContentItem, 'id' | 'createdAt'>) => {
    if (!loggedInSubjectId) return;
    const newItem: ContentItem = {
        ...newItemData,
        id: `content-${Date.now()}`,
        createdAt: new Date().toISOString(),
    };
    const newSubjects = subjects.map(s => {
        if (s.id === loggedInSubjectId) {
            return { ...s, content: [newItem, ...s.content] };
        }
        return s;
    });
    updateSubjects(newSubjects);
    setIsUploading(false);
  }

  const handleDeleteContent = (itemId: string) => {
     if (!loggedInSubjectId || !window.confirm("Are you sure you want to delete this content?")) return;
     const newSubjects = subjects.map(s => {
        if (s.id === loggedInSubjectId) {
            return { ...s, content: s.content.filter(c => c.id !== itemId) };
        }
        return s;
    });
    updateSubjects(newSubjects);
  }

  const handleHeaderImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && loggedInSubjectId) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        const newSubjects = subjects.map(s => {
          if (s.id === loggedInSubjectId) {
            return { ...s, headerImage: imageUrl };
          }
          return s;
        });
        updateSubjects(newSubjects);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loggedInSubjectId === 'login-form') {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (!loggedInSubjectId) {
    // Student/Public View
    return (
      <div className="min-h-screen bg-slate-100 font-sans">
        <header className="bg-white shadow-sm">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                <h1 className="text-3xl font-bold text-sky-800">AprendeLocal</h1>
                <button onClick={() => handleLogin('login')} className="px-4 py-2 text-sm font-medium bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300 transition-colors">Teacher Login</button>
            </div>
        </header>
        
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {!activeSubject ? (
                 <>
                    <h2 className="text-2xl font-semibold text-slate-700 mb-6">Selecciona un Area</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {subjects.map(subject => (
                            <button key={subject.id} onClick={() => setActiveSubject(subject)} className="block text-left p-6 bg-white rounded-xl shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                                <h3 className="text-xl font-bold text-sky-700">{subject.name}</h3>
                                <p className="text-slate-600 mt-2">{subject.content.length} materials available</p>
                            </button>
                        ))}
                    </div>
                </>
            ) : (
                <div>
                     <button onClick={() => setActiveSubject(null)} className="mb-6 px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors">&larr; Back to Subjects</button>
                    <div className="relative h-48 md:h-64 rounded-xl overflow-hidden mb-8 shadow-lg">
                        <img src={activeSubject.headerImage} alt={`${activeSubject.name} header`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                            <h2 className="text-4xl font-bold text-white tracking-wider">{activeSubject.name}</h2>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {activeSubject.content.length > 0 ? activeSubject.content.map(item => (
                            <ContentCard key={item.id} item={item} isTeacherView={false} />
                        )) : <p className="text-slate-500 col-span-full text-center py-10">No materials available for this subject yet.</p>}
                    </div>
                </div>
            )}
        </main>
      </div>
    );
  }

  const currentSubject = subjects.find(s => s.id === loggedInSubjectId);
  if (!currentSubject) {
      // This case should ideally not be hit if logic is correct,
      // but as a fallback, we show the login page.
      return <LoginPage onLogin={handleLogin} />;
  }

  // Teacher View
  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      {isUploading && <UploadContentModal onClose={() => setIsUploading(false)} onSave={handleSaveContent} />}
      <header className="bg-white shadow-sm">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-sky-800">Teacher Dashboard</h1>
                <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300 transition-colors">Log Out</button>
            </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="relative h-48 md:h-64 rounded-xl overflow-hidden mb-8 shadow-lg group">
            <img src={currentSubject.headerImage} alt={`${currentSubject.name} header`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                <h2 className="text-4xl font-bold text-white tracking-wider">{currentSubject.name}</h2>
            </div>
            <label className="absolute bottom-4 right-4 cursor-pointer bg-white bg-opacity-80 text-slate-800 px-3 py-1 rounded-md text-sm hover:bg-opacity-100 opacity-0 group-hover:opacity-100 transition-all duration-300">
                Change Header
                <input type="file" accept="image/*" className="sr-only" onChange={handleHeaderImageChange} />
            </label>
        </div>

        <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold text-slate-700">Your Content</h3>
            <button onClick={() => setIsUploading(true)} className="px-5 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 shadow-sm transition-colors">
                + Add New Content
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {currentSubject.content.length > 0 ? currentSubject.content.map(item => (
                <ContentCard key={item.id} item={item} isTeacherView={true} onDelete={() => handleDeleteContent(item.id)} />
            )) : <p className="text-slate-500 col-span-full text-center py-10">You haven't added any content yet. Click 'Add New Content' to get started.</p>}
        </div>
      </main>
    </div>
  );
};

export default App;
