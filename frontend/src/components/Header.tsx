import React from 'react';

interface HeaderProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentDate, onPreviousMonth, onNextMonth }) => {
  const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <header className="bg-primary text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Expense Tracker V2</h1>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={onPreviousMonth}
              className="bg-white text-primary px-4 py-2 rounded-lg hover:bg-gray-100 transition font-semibold"
            >
              &lt;
            </button>
            <span className="text-xl font-semibold min-w-[200px] text-center">
              {monthYear}
            </span>
            <button
              onClick={onNextMonth}
              className="bg-white text-primary px-4 py-2 rounded-lg hover:bg-gray-100 transition font-semibold"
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
