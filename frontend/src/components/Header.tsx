import React from 'react';

interface HeaderProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentDate, onPreviousMonth, onNextMonth }) => {
  const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Expense Tracker V2</h1>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={onPreviousMonth}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition font-semibold"
            >
              &lt;
            </button>
            <span className="text-xl font-semibold min-w-[200px] text-center">
              {monthYear}
            </span>
            <button
              onClick={onNextMonth}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition font-semibold"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
