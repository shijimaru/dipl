import React, { createContext, useState, useContext, useEffect } from 'react';

// 1. Создаем контекст
const BookingContext = createContext(null);

// Начальное состояние для бронирования с дефолтным userId
const initialBookingState = {
  service: null,
  specialist: null,
  date: '',
  time: '',
  clientData: {
    name: '',
    phone: '',
    email: '',
    userId: 1 // Возвращаем ID по умолчанию на фронтенд
  }
};

// 2. Создаем Провайдер компонент
export function BookingProvider({ children }) {
  // Инициализируем состояние с проверкой localStorage
  const [currentBooking, setCurrentBooking] = useState(() => {
    const saved = localStorage.getItem('youmi_current_booking');
    return saved ? JSON.parse(saved) : initialBookingState;
  });

  // Синхронизируем состояние с localStorage при каждом его изменении
  useEffect(() => {
    localStorage.setItem('youmi_current_booking', JSON.stringify(currentBooking));
  }, [currentBooking]);

  // Функция для обновления конкретных полей бронирования с безопасным глубоким слиянием clientData
  const updateBookingFields = (fields) => {
    setCurrentBooking((prev) => {
      const updatedClientData = fields.clientData 
        ? { ...prev.clientData, ...fields.clientData } 
        : prev.clientData;

      return {
        ...prev,
        ...fields,
        clientData: updatedClientData
      };
    });
  };

  // Функция полного сброса (вызывается после успешной оплаты)
  const clearCurrentBooking = () => {
    setCurrentBooking(initialBookingState);
    localStorage.removeItem('youmi_current_booking');
  };

  return (
    <BookingContext.Provider value={{ currentBooking, updateBookingFields, clearCurrentBooking }}>
      {children}
    </BookingContext.Provider>
  );
}

// 3. Кастомный хук для использования в компонентах шагов записи и оплаты
export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking должен использоваться внутри BookingProvider');
  }
  return context;
}