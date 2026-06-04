// client/src/pages/Success.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Success() {
  const navigate = useNavigate();

  return (
    <div className="min-h-10 flex items-center justify-center p-4 selection:bg-transparent">
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-center gap-12 md:gap-24">
        
        {/* Левая колонка: Текст */}
        <div className="text-center md:text-left max-w-md">
          <h1 className="text-[32px] md:text-[40px] font-bold text-[#7A71C7] leading-tight mb-2">
            Оплата прошла успешно!
          </h1>
        </div>

        {/* Правая колонка: Иллюстрация */}
        <div className="flex justify-center items-center max-w-[200px] md:max-w-xs">
          <img 
            src="/src/assets/images/succes_check.svg" 
            alt="Success Checkmark" 
            className="w-full h-auto object-contain"
          />
        </div>

      </div>

      {/* Контейнер кнопки по центру снизу, как на макете */}
      <div className="absolute bottom-100 left-0 right-0 flex justify-center">
        <div className="relative inline-block">
          {/* Смещенная подложка/тень кнопки */}
          <div className="absolute inset-0 bg-[#7A71C7] opacity-30 transform translate-x-1 translate-y-1 rounded-xl"></div>
          
          <button
            onClick={() => navigate('/')}
            className="relative bg-[#7A71C7] text-white font-medium text-sm px-16 py-3.5 rounded-xl hover:bg-[#685FB3] transition-colors min-w-[300px]"
          >
            Главная
          </button>
        </div>
      </div>
    </div>
  );
}