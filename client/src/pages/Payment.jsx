import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';

export default function Payment() {
  const { currentBooking, clearCurrentBooking } = useBooking();
  const location = useLocation();
  const navigate = useNavigate();
  const [isPaying, setIsPaying] = useState(false);

  // Состояния для полей карты
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholder, setCardholder] = useState('');
  const [rememberCard, setRememberCard] = useState(false);

  // Получаем id бронирования, переданный через navigate
  const bookingId = location.state?.bookingId;

  // Безопасная проверка: если в контексте нет даже выбранной услуги, значит зашли в обход визарда
  if (!currentBooking || !currentBooking.service) {
    return (
      <div className="max-w-md mx-auto my-20 text-center p-6 bg-white rounded-3xl border">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Данные бронирования не найдены</h2>
        <p className="text-sm text-gray-400 mb-6">Возможно, вы обновили страницу или не завершили запись.</p>
        <button onClick={() => navigate('/')} className="bg-[#7A71C7] text-white px-6 py-3 rounded-xl text-sm font-medium">
          Начать сначала
        </button>
      </div>
    );
  }

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!bookingId) {
      alert('Критическая ошибка: отсутствует ID бронирования для оплаты.');
      return;
    }

    setIsPaying(true);
    try {
      // Отправляем запрос на эндпоинт оплаты вашего бэкенда
      const response = await fetch(`http://localhost:5000/api/bookings/${bookingId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardNumber, expiry, cvv, cardholder, rememberCard })
      });

      if (response.ok) {
        clearCurrentBooking(); // Очищаем кэш визарда СТРОГО ПОСЛЕ успешной оплаты
        navigate('/success'); // Перенаправление на страницу успешной оплаты вместо alert
      } else {
        const err = await response.json();
        alert(`Ошибка при оплате: ${err.error || 'Что-то пошло не так'}`);
      }
    } catch (error) {
      console.error(error);
      alert('Ошибка соединения с сервером при проведении транзакции');
    } finally {
      setIsPaying(false);
    }
  };

  // Ограничение: только цифры, максимум 16 знаков, разделение пробелами каждые 4 символа
const handleCardNumberChange = (e) => {
  const value = e.target.value.replace(/\D/g, ''); // Удаляем всё, кроме цифр
  const trimmed = value.slice(0, 16); // Ограничиваем длину до 16 цифр
  const matches = trimmed.match(/\d{1,4}/g); // Разбиваем на группы по 4
  
  setCardNumber(matches ? matches.join(' ') : '');
};

// Ограничение: только цифры, формат ММ/ГГ, максимум 4 цифры
const handleExpiryChange = (e) => {
  const value = e.target.value.replace(/\D/g, ''); // Удаляем всё, кроме цифр
  const trimmed = value.slice(0, 4); // Ограничиваем длину до 4 цифр
  
  if (trimmed.length >= 3) {
    setExpiry(`${trimmed.slice(0, 2)}/${trimmed.slice(2)}`);
  } else {
    setExpiry(trimmed);
  }
};

// Ограничение: только цифры, максимум 3 символа
const handleCvvChange = (e) => {
  const value = e.target.value.replace(/\D/g, ''); // Удаляем всё, кроме цифр
  setCvv(value.slice(0, 3)); // Ограничиваем длину до 3 цифр
};

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-between gap-12">
        
        {/* Левая колонка: Форма оплаты */}
        <div className="w-full md:max-w-md">
          <h2 className="text-[22px] font-bold text-[#3B384B] mb-8">
            Заполнение данных для оплаты
          </h2>

          <form onSubmit={handlePaymentSubmit} className="space-y-5">
            {/* Номер карты */}
            <div>
              <label className="block text-[13px] font-medium text-[#7c72c0] mb-2">
                Номер карты
              </label>
              <input
                type="text"
                required
                value={cardNumber}
                onChange={handleCardNumberChange}
                placeholder="0000 0000 0000 0000"
                maxLength="19"
                className="w-full border border-[#D5D3E2] rounded-xl px-4 py-3 text-base text-[#7c72c0] placeholder-[#D5D3E2] focus:outline-none focus:border-[#7A71C7] focus:ring-1 focus:ring-[#7A71C7]"
              />
            </div>

            {/* Срок действия и CVV */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#7c72c0] mb-2">
                  Действительна
                </label>
                <input
                  type="text"
                  required
                  value={expiry}
                  onChange={handleExpiryChange}
                  placeholder="01/24"
                  maxLength="5"
                  className="w-full border border-[#D5D3E2] rounded-xl px-4 py-3 text-base text-[#7c72c0] placeholder-[#D5D3E2] focus:outline-none focus:border-[#7A71C7] focus:ring-1 focus:ring-[#7A71C7]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#7c72c0] mb-2">
                  CVV
                </label>
                <input
                  type="password"
                  required
                  maxLength="3"
                  value={cvv}
                  onChange={handleCvvChange}
                  placeholder="000"
                  maxLength="3"
                  className="w-full border border-[#D5D3E2] rounded-xl px-4 py-3 text-base text-[#7c72c0] placeholder-[#D5D3E2] focus:outline-none focus:border-[#7A71C7] focus:ring-1 focus:ring-[#7A71C7]"
                />
              </div>
            </div>

            {/* Держатель карты */}
            <div>
              <label className="block text-[13px] font-medium text-[#7c72c0] mb-2">
                Держатель карты
              </label>
              <input
                type="text"
                required
                value={cardholder}
                onChange={(e) => setCardholder(e.target.value.toUpperCase())}
                placeholder="IVAN IVANOV"
                className="w-full border border-[#D5D3E2] rounded-xl px-4 py-3 text-base text-[#7c72c0] placeholder-[#D5D3E2] focus:outline-none focus:border-[#7A71C7] focus:ring-1 focus:ring-[#7A71C7]"
              />
            </div>

            {/* Чекбокс запоминания карты */}
            <div className="flex items-center space-x-3 pt-2">
              <input
                type="checkbox"
                id="rememberCard"
                checked={rememberCard}
                onChange={(e) => setRememberCard(e.target.checked)}
                className="w-5 h-5 border-[#D5D3E2] rounded text-[#7A71C7] focus:ring-[#7A71C7]"
              />
              <label htmlFor="rememberCard" className="text-[14px] text-[#69657B] cursor-pointer selection:bg-transparent">
                Запомнить карту для последующих оплат
              </label>
            </div>

            {/* Кнопка отправки */}
            <div className="pt-6 flex justify-center">
              <div className="relative inline-block">
                {/* Тень кнопки */}
                <div className="absolute inset-0 bg-[#7A71C7] opacity-30 blur-md transform translate-y-2 rounded-2xl"></div>
                <button
                  type="submit"
                  disabled={isPaying}
                  className="relative bg-[#7A71C7] text-white font-medium text-base px-16 py-4 rounded-2xl hover:bg-[#685FB3] transition-all disabled:opacity-50 min-w-[240px]"
                >
                  {isPaying ? 'Обработка...' : 'Оплатить'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Правая колонка: Иллюстрация */}
        <div className="hidden md:flex flex-1 justify-center items-center max-w-xs">
          <img 
            src="/src/assets/images/coin.svg" 
            alt="Payment Illustration" 
            className="w-full h-auto object-contain"
          />
        </div>

      </div>
    </div>
  );
}