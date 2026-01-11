import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import RecurringExpenses from './pages/RecurringExpenses';

function App() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <Header
          currentDate={currentDate}
          onPreviousMonth={handlePreviousMonth}
          onNextMonth={handleNextMonth}
        />
        <Navigation />
        
        <div className="container mx-auto px-4 py-6">
          <Routes>
            <Route 
              path="/" 
              element={
                <Dashboard 
                  currentDate={currentDate} 
                  monthNames={monthNames}
                />
              } 
            />
            <Route 
              path="/analytics" 
              element={
                <Analytics 
                  currentDate={currentDate}
                />
              } 
            />
            <Route 
              path="/recurring" 
              element={<RecurringExpenses />} 
            />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;