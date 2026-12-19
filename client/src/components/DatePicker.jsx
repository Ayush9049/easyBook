import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDateISO, formatReadableDate } from '../utils/dateUtils.js';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parseISODate(iso) {
  const [y, m, d] = (iso || formatDateISO()).split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

function toISODate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function DatePicker({ id = 'booking-date', value, min, onChange }) {
  const todayISO = formatDateISO();
  const minISO = min || todayISO;
  const initial = parseISODate(value || todayISO);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!value) return;
    const parsed = parseISODate(value);
    setViewYear(parsed.year);
    setViewMonth(parsed.month);
  }, [value]);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }

    function handleEscape(e) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const minParsed = parseISODate(minISO);
  const canGoPrev =
    viewYear > minParsed.year || (viewYear === minParsed.year && viewMonth > minParsed.month);

  const days = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= totalDays; day += 1) {
      cells.push(toISODate(viewYear, viewMonth, day));
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelect = (iso) => {
    onChange(iso);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="datepicker-wrap">
      <button
        id={id}
        type="button"
        className={`datepicker-trigger ${open ? 'open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{value ? formatReadableDate(value) : 'Select appointment date'}</span>
        <Calendar size={16} className="muted" />
      </button>

      {open && (
        <div className="calendar-popover" role="dialog" aria-label="Appointment calendar">
          <div className="calendar-header">
            <button
              type="button"
              className="calendar-nav-btn"
              onClick={handlePrevMonth}
              disabled={!canGoPrev}
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="calendar-month-title">{monthLabel}</span>
            <button
              type="button"
              className="calendar-nav-btn"
              onClick={handleNextMonth}
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="calendar-weekdays">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {days.map((iso, idx) => {
              if (!iso) {
                return <span key={`empty-${idx}`} />;
              }
              const dayNumber = Number(iso.split('-')[2]);
              const isDisabled = iso < minISO;
              const isSelected = iso === value;
              const isToday = iso === todayISO;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelect(iso)}
                  className={`calendar-day ${isSelected ? 'selected' : ''} ${
                    isToday ? 'today' : ''
                  }`}
                >
                  {dayNumber}
                </button>
              );
            })}
          </div>

          <div className="calendar-footer">
            <button
              type="button"
              className="btn btn-ghost small"
              onClick={() => handleSelect(todayISO < minISO ? minISO : todayISO)}
            >
              Today
            </button>
            <button
              type="button"
              className="btn btn-ghost small"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
