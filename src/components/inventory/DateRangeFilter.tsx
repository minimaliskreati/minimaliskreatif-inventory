import { Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { format } from 'date-fns';
import { useState } from 'react';

interface DateRangeFilterProps {
  from: Date;
  to: Date;
  onRangeChange: (from: Date, to: Date) => void;
}

export function DateRangeFilter({ from, to, onRangeChange }: DateRangeFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tempFrom, setTempFrom] = useState<Date>(from);
  const [tempTo, setTempTo] = useState<Date>(to);
  const [selectingFrom, setSelectingFrom] = useState(true);

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;

    if (selectingFrom) {
      setTempFrom(date);
      setSelectingFrom(false);
    } else {
      setTempTo(date);
      setSelectingFrom(true);
    }
  };

  const handleApply = () => {
    const fromDate = new Date(tempFrom);
    const toDate = new Date(tempTo);
    
    if (fromDate > toDate) {
      onRangeChange(toDate, fromDate);
    } else {
      onRangeChange(fromDate, toDate);
    }
    setIsOpen(false);
  };

  const handlePreset = (days: number) => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    const fromDate = new Date(today);
    fromDate.setDate(fromDate.getDate() - days);
    fromDate.setHours(0, 0, 0, 0);
    
    setTempFrom(fromDate);
    setTempTo(today);
    onRangeChange(fromDate, today);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="font-['Outfit'] font-medium justify-start text-left"
        >
          <Calendar className="mr-2 h-4 w-4" />
          {format(from, 'dd MMM yyyy')} - {format(to, 'dd MMM yyyy')}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 bg-white" align="start">
        <div className="flex">
          <div className="border-r p-4 space-y-2">
            <p className="text-sm font-semibold text-gray-900 mb-3">Quick Select</p>
            <Button
              variant="ghost"
              className="w-full justify-start text-sm"
              onClick={() => handlePreset(0)}
            >
              Today
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-sm"
              onClick={() => handlePreset(6)}
            >
              Last 7 days
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-sm"
              onClick={() => handlePreset(29)}
            >
              Last 30 days
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start text-sm"
              onClick={() => handlePreset(89)}
            >
              Last 90 days
            </Button>
          </div>
          <div className="p-4">
            <p className="text-sm font-semibold text-gray-900 mb-2">
              {selectingFrom ? 'Select start date' : 'Select end date'}
            </p>
            <CalendarComponent
              mode="single"
              selected={selectingFrom ? tempFrom : tempTo}
              onSelect={handleDateSelect}
              initialFocus
            />
            <div className="flex gap-2 mt-4 pt-4 border-t">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={handleApply}
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
