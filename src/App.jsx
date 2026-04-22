import { useEffect, useState } from 'react'
import './App.css'
import Header from '@/components/Header';
import List from '@/components/List';

function App({ setTitle, setMessage }) {
  const [sections, setSections] = useState(() => {
    const saved = localStorage.getItem('sections');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchTerm, setSearchTerm] = useState(() => {
    const saved = localStorage.getItem('searchTerm');
    return saved || "";
  });

  const [priorityFilter, setPriorityFilter] = useState(() => {
    const saved = localStorage.getItem('priorityFilter');
    return saved || 'all';
  });

  const [statusFilter, setStatusFilter] = useState(() => {
    const saved = localStorage.getItem('statusFilter');
    return saved || 'all';
  });

  useEffect(() => {
    localStorage.setItem('sections', JSON.stringify(sections));
  }, [sections]);

  useEffect(() => {
    localStorage.setItem('searchTerm', searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    localStorage.setItem('priorityFilter', priorityFilter);
  }, [priorityFilter]);

  useEffect(() => {
    localStorage.setItem('statusFilter', statusFilter);
  }, [statusFilter]);

  const totalTaskCount = sections.reduce((count, section) => count + section.tasks.length, 0);

  const applyFilters = (task) => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesText = task.text?.toLowerCase().includes(searchLower);
      const matchesDescription = task.description?.toLowerCase().includes(searchLower);
      if (!matchesText && !matchesDescription) {
        return false;
      }
    }

    if (priorityFilter && priorityFilter !== 'all') {
      if (task.priority !== priorityFilter) {
        return false;
      }
    }

    if (statusFilter && statusFilter !== 'all') {
      if (statusFilter === 'done' && !task.done) {
        return false;
      }
      if (statusFilter === 'pending' && task.done) {
        return false;
      }
      if (statusFilter === 'overdue') {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (dueDate >= today || task.done) return false;
      }
    }

    return true;
  };

  const filteredTaskCount = sections.reduce((count, section) => {
    return count + section.tasks.filter(applyFilters).length;
  }, 0);

  const resetBoard = () => {
    setSections([]);
    setSearchTerm("");
    setPriorityFilter('all');
    setStatusFilter('all');
    setTitle("");
    setMessage("");
    localStorage.removeItem('searchTerm');
    localStorage.removeItem('priorityFilter');
    localStorage.removeItem('statusFilter');
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setPriorityFilter('all');
    setStatusFilter('all');
  };

  const hasActiveFilters = searchTerm || priorityFilter !== 'all' || statusFilter !== 'all';

  return (
    <div>
      <main className='min-h-screen w-full bg-zinc-300 dark:bg-zinc-800 transition-colors duration-500'>
        <Header
          resetBoard={resetBoard}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          hasActiveFilters={hasActiveFilters}
          clearAllFilters={clearAllFilters}
          filteredTaskCount={filteredTaskCount}
          totalTaskCount={totalTaskCount}
        />
        <List
          sections={sections}
          setSections={setSections}
          searchTerm={searchTerm}
          priorityFilter={priorityFilter}
          statusFilter={statusFilter}
        />
      </main>
    </div>
  )
}

export default App
