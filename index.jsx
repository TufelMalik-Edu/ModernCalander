import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  Calculator, 
  List, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  CalendarDays, 
  Clock, 
  Trash2, 
  X,
  Info,
  Menu
} from 'lucide-react';

// --- Utility Functions ---

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Returns local 'YYYY-MM-DD' avoiding UTC timezone shifts
const toLocalISOString = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseLocalDate = (dateString) => {
  if (!dateString) return new Date();
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export default function App() {
  const [activeTab, setActiveTab] = useState('calendar'); // 'calendar', 'calculator', 'events'
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date()); // Controls the month being viewed
  const [selectedDate, setSelectedDate] = useState(toLocalISOString(new Date()));
  const [events, setEvents] = useState({}); // { 'YYYY-MM-DD': [{ id, title, time, desc }] }
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);

  // Calculator State
  const [calcDob, setCalcDob] = useState('');
  const [calcDate1, setCalcDate1] = useState('');
  const [calcDate2, setCalcDate2] = useState('');

  // --- Calendar Logic ---

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleGoToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(toLocalISOString(new Date()));
  };

  const calendarGrid = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    const grid = [];
    
    // Previous month padding
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - 1, daysInPrevMonth - i);
      grid.push({ date: d, isCurrentMonth: false, dateStr: toLocalISOString(d) });
    }
    
    // Current month
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(currentYear, currentMonth, i);
      grid.push({ date: d, isCurrentMonth: true, dateStr: toLocalISOString(d) });
    }
    
    // Next month padding (to fill 42 cells - 6 rows)
    const remainingCells = 42 - grid.length;
    for (let i = 1; i <= remainingCells; i++) {
      const d = new Date(currentYear, currentMonth + 1, i);
      grid.push({ date: d, isCurrentMonth: false, dateStr: toLocalISOString(d) });
    }
    
    return grid;
  }, [currentYear, currentMonth]);

  // --- Event Logic ---
  const handleAddEvent = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newEvent = {
      id: Date.now().toString(),
      title: formData.get('title'),
      time: formData.get('time'),
      description: formData.get('description'),
    };

    setEvents(prev => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newEvent]
    }));
    setIsEventModalOpen(false);
  };

  const handleDeleteEvent = (dateStr, eventId) => {
    setEvents(prev => {
      const updatedDateEvents = prev[dateStr].filter(ev => ev.id !== eventId);
      if (updatedDateEvents.length === 0) {
        const newEvents = { ...prev };
        delete newEvents[dateStr];
        return newEvents;
      }
      return { ...prev, [dateStr]: updatedDateEvents };
    });
  };

  // --- Calculator Logic ---
  const calculateAge = (dobString) => {
    if (!dobString) return null;
    const dob = parseLocalDate(dobString);
    const now = new Date();
    
    let years = now.getFullYear() - dob.getFullYear();
    let months = now.getMonth() - dob.getMonth();
    let days = now.getDate() - dob.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }
    
    if (years < 0) return { error: "Date of birth cannot be in the future." };
    return { years, months, days };
  };

  const calculateDateDiff = (d1Str, d2Str) => {
    if (!d1Str || !d2Str) return null;
    const d1 = parseLocalDate(d1Str);
    const d2 = parseLocalDate(d2Str);
    
    const diffTime = Math.abs(d2 - d1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return {
      days: diffDays,
      weeks: (diffDays / 7).toFixed(1),
      months: (diffDays / 30.436875).toFixed(1) // Average month length
    };
  };

  const ageResult = useMemo(() => calculateAge(calcDob), [calcDob]);
  const diffResult = useMemo(() => calculateDateDiff(calcDate1, calcDate2), [calcDate1, calcDate2]);

  // --- Components ---

  const Navigation = () => (
    <nav className="flex flex-col gap-2 w-full">
      {[
        { id: 'calendar', icon: CalendarIcon, label: 'Calendar View' },
        { id: 'calculator', icon: Calculator, label: 'Date Tools' },
        { id: 'events', icon: List, label: 'All Events' },
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
            activeTab === item.id 
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
              : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
          }`}
        >
          <item.icon size={20} />
          {item.label}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800">
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
          <CalendarDays size={24} />
          OmniCal
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar (Desktop) & Mobile Drawer */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-10 w-64 bg-white border-r border-slate-200 p-6 flex flex-col transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="hidden md:flex items-center gap-2 text-indigo-600 font-bold text-2xl mb-10">
          <CalendarDays size={28} />
          OmniCal
        </div>
        <Navigation />
        
        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="bg-indigo-50 p-4 rounded-xl text-sm text-indigo-800">
            <h4 className="font-semibold flex items-center gap-2 mb-1"><Info size={16}/> Tip</h4>
            <p>Select a date in the calendar and click the + button to add events.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 h-screen overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          
          {/* --- VIEW: CALENDAR --- */}
          {activeTab === 'calendar' && (
            <div className="flex flex-col lg:flex-row gap-8">
              
              {/* Calendar Section */}
              <div className="flex-1 bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-800">
                      {MONTHS[currentMonth]} {currentYear}
                    </h2>
                    <button 
                      onClick={handleGoToToday}
                      className="px-3 py-1 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      Today
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-slate-100 text-slate-600 transition-colors">
                      <ChevronLeft size={24} />
                    </button>
                    <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-slate-100 text-slate-600 transition-colors">
                      <ChevronRight size={24} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2">
                  {DAYS_OF_WEEK.map(day => (
                    <div key={day} className="text-center text-sm font-semibold text-slate-400 py-2">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 md:gap-2">
                  {calendarGrid.map((cell, idx) => {
                    const isSelected = cell.dateStr === selectedDate;
                    const isToday = cell.dateStr === toLocalISOString(new Date());
                    const hasEvents = events[cell.dateStr]?.length > 0;

                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedDate(cell.dateStr)}
                        className={`
                          aspect-square relative p-1 md:p-2 rounded-xl flex flex-col items-center justify-center text-sm md:text-base transition-all
                          ${!cell.isCurrentMonth ? 'text-slate-300' : 'text-slate-700 font-medium hover:bg-slate-50'}
                          ${isSelected ? 'ring-2 ring-indigo-600 bg-indigo-50 text-indigo-700' : ''}
                        `}
                      >
                        <span className={`
                          w-8 h-8 flex items-center justify-center rounded-full
                          ${isToday ? 'bg-indigo-600 text-white font-bold' : ''}
                        `}>
                          {cell.date.getDate()}
                        </span>
                        
                        {/* Event Indicator Dots */}
                        {hasEvents && (
                          <div className="flex gap-1 mt-1">
                            {events[cell.dateStr].slice(0, 3).map((_, i) => (
                              <div key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                            ))}
                            {events[cell.dateStr].length > 3 && (
                              <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Side Panel: Selected Date Details */}
              <div className="w-full lg:w-80 flex flex-col gap-4">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-slate-500 text-sm font-medium">Selected Date</p>
                      <h3 className="text-xl font-bold text-slate-800">
                        {parseLocalDate(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                      </h3>
                    </div>
                  </div>

                  <button 
                    onClick={() => setIsEventModalOpen(true)}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors mb-6 shadow-sm shadow-indigo-200"
                  >
                    <Plus size={20} />
                    Add Event
                  </button>

                  <div className="flex flex-col gap-3">
                    {events[selectedDate]?.length > 0 ? (
                      events[selectedDate].map(ev => (
                        <div key={ev.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 group relative">
                          <h4 className="font-bold text-slate-800 pr-8">{ev.title}</h4>
                          {ev.time && (
                            <div className="flex items-center gap-1 text-xs text-indigo-600 font-semibold mt-1">
                              <Clock size={12} /> {ev.time}
                            </div>
                          )}
                          {ev.description && (
                            <p className="text-sm text-slate-600 mt-2 line-clamp-2">{ev.description}</p>
                          )}
                          <button 
                            onClick={() => handleDeleteEvent(selectedDate, ev.id)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-400 flex flex-col items-center gap-2">
                        <CalendarDays size={32} className="opacity-50" />
                        <p className="text-sm">No events for this day</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- VIEW: CALCULATOR / DATE TOOLS --- */}
          {activeTab === 'calculator' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto space-y-8">
              
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <Calculator size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">Age & DOB Checker</h2>
                    <p className="text-slate-500 text-sm">Find exact age in years, months, and days.</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8 items-start">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Enter Date of Birth</label>
                    <input 
                      type="date" 
                      value={calcDob}
                      onChange={(e) => setCalcDob(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-lg font-medium"
                    />
                  </div>

                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col justify-center min-h-[120px]">
                    {calcDob ? (
                      ageResult?.error ? (
                        <p className="text-red-500 font-medium">{ageResult.error}</p>
                      ) : (
                        <div>
                          <p className="text-sm text-slate-500 mb-1">Exact Age:</p>
                          <p className="text-2xl font-bold text-slate-800">
                            <span className="text-indigo-600">{ageResult.years}</span> Years,{' '}
                            <span className="text-indigo-600">{ageResult.months}</span> Months,{' '}
                            <span className="text-indigo-600">{ageResult.days}</span> Days
                          </p>
                        </div>
                      )
                    ) : (
                      <p className="text-slate-400 text-center">Select a date to calculate age.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                    <CalendarDays size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">Date Range Calculator</h2>
                    <p className="text-slate-500 text-sm">Calculate the difference between two dates.</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Start Date</label>
                    <input 
                      type="date" 
                      value={calcDate1}
                      onChange={(e) => setCalcDate1(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">End Date</label>
                    <input 
                      type="date" 
                      value={calcDate2}
                      onChange={(e) => setCalcDate2(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100 flex flex-col justify-center min-h-[120px]">
                  {calcDate1 && calcDate2 ? (
                     <div>
                       <p className="text-sm text-slate-600 mb-3">Time between these dates:</p>
                       <div className="flex flex-wrap gap-4">
                         <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-emerald-100">
                           <span className="font-bold text-emerald-600 text-xl">{diffResult.days}</span>
                           <span className="text-slate-500 ml-2 text-sm">Days</span>
                         </div>
                         <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-emerald-100">
                           <span className="font-bold text-emerald-600 text-xl">{diffResult.weeks}</span>
                           <span className="text-slate-500 ml-2 text-sm">Weeks</span>
                         </div>
                         <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-emerald-100">
                           <span className="font-bold text-emerald-600 text-xl">{diffResult.months}</span>
                           <span className="text-slate-500 ml-2 text-sm">Months</span>
                         </div>
                       </div>
                     </div>
                  ) : (
                    <p className="text-slate-400 text-center">Select both dates to see the difference.</p>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* --- VIEW: ALL EVENTS --- */}
          {activeTab === 'events' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                <h2 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                  <List className="text-indigo-600" />
                  All Scheduled Events
                </h2>

                <div className="space-y-6">
                  {Object.keys(events).length > 0 ? (
                    Object.keys(events)
                      .sort((a, b) => new Date(a) - new Date(b))
                      .map(dateStr => (
                        <div key={dateStr} className="flex flex-col md:flex-row gap-4 md:gap-8 relative border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                          
                          <div className="w-full md:w-48 shrink-0">
                            <div className="sticky top-4">
                              <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 font-semibold rounded-lg text-sm mb-1">
                                {parseLocalDate(dateStr).toLocaleDateString(undefined, { weekday: 'short' })}
                              </span>
                              <h3 className="text-xl font-bold text-slate-800">
                                {parseLocalDate(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              </h3>
                            </div>
                          </div>

                          <div className="flex-1 space-y-3">
                            {events[dateStr].map(ev => (
                              <div key={ev.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 group relative">
                                <h4 className="font-bold text-lg text-slate-800 pr-8">{ev.title}</h4>
                                {ev.time && (
                                  <div className="flex items-center gap-1 text-sm text-indigo-600 font-medium mt-1 mb-2">
                                    <Clock size={14} /> {ev.time}
                                  </div>
                                )}
                                {ev.description && (
                                  <p className="text-slate-600">{ev.description}</p>
                                )}
                                <button 
                                  onClick={() => handleDeleteEvent(dateStr, ev.id)}
                                  className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors md:opacity-0 group-hover:opacity-100"
                                  title="Delete Event"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="text-center py-20">
                      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-50 text-slate-300 mb-4">
                        <CalendarDays size={40} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-700 mb-2">No Events Yet</h3>
                      <p className="text-slate-500">Go to the Calendar view to start adding events to your schedule.</p>
                      <button 
                        onClick={() => setActiveTab('calendar')}
                        className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
                      >
                        Go to Calendar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Event Creation Modal */}
      {isEventModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-800">Add Event</h3>
              <button 
                onClick={() => setIsEventModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddEvent} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 font-medium">
                  {parseLocalDate(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Event Title <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  name="title"
                  required
                  placeholder="e.g. Doctor's Appointment"
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Time (Optional)</label>
                <input 
                  type="time" 
                  name="time"
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Description (Optional)</label>
                <textarea 
                  name="description"
                  rows="3"
                  placeholder="Add details here..."
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
                ></textarea>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsEventModalOpen(false)}
                  className="flex-1 py-3 px-4 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 px-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
