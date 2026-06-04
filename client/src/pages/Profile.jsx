import React, { useEffect } from 'react';
import { Navigate, useParams, useNavigate } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';
import { useAuth } from '../context/AuthContext';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

export default function Profile() {
  const { tab = 'scheduled' } = useParams();
  const navigate = useNavigate();

  const {
    loading,
    bookingsActive,
    bookingsArchive,
    cancelBooking
  } = useProfile();

  const {
    user,
    loading: authLoading
  } = useAuth();

  const currentBooking = bookingsActive && bookingsActive.length > 0 ? bookingsActive[0] : null;

  useEffect(() => {
    if (
      !loading &&
      tab === 'scheduled' &&
      (!bookingsActive || bookingsActive.length === 0)
    ) {
      // Автоматический редирект отключен согласно вашему комментарию
    }
  }, [loading, bookingsActive, tab, navigate]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center py-40">
        <div className="text-gray-400 font-medium">
          Загрузка личного кабинета...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-12 pt-8 pb-20">

      {/* Навигационные табы */}
      <div className="flex items-center gap-10 mb-14">
        <button
          onClick={() => navigate('/profile/scheduled')}
          className={`text-[16px] font-medium transition-all px-7 py-2.5 rounded-full ${tab === 'scheduled'
              ? 'bg-[#7873BE] text-white'
              : 'text-gray-400 hover:text-gray-600'
            }`}
        >
          Запланированные
        </button>

        <button
          onClick={() => navigate('/profile/archive')}
          className={`text-[16px] font-medium transition-all px-7 py-2.5 rounded-full ${tab === 'archive'
              ? 'bg-[#7873BE] text-white'
              : 'text-gray-400 hover:text-gray-600'
            }`}
        >
          Архив
        </button>
      </div>

      {/* Контентная зона */}
      <div>

        {/* ТАБ: ЗАПЛАНИРОВАННЫЕ */}
        {tab === 'scheduled' && (
          <div className="flex flex-col lg:flex-row items-start justify-between gap-12 w-full">
            <div className="flex-1 w-full space-y-6">
              {!bookingsActive || bookingsActive.length === 0 ? (
                <div className="bg-[#edf3f8] rounded-[24px] p-10 text-center text-gray-500 font-medium max-w-[460px]">
                  У вас нет активных записей
                </div>
              ) : (
                bookingsActive.map((booking) => {
                  const masterName = booking.specialist?.name || booking.specialistName || 'Мастер';
                  const masterAvatar = booking.specialist?.avatar || booking.specialistAvatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face';
                  const serviceName = booking.service?.name || booking.serviceName || 'Услуга';
                  const servicePrice = booking.service?.price || booking.price || 'Не указана';

                  return (
                    <div
                      key={booking.id}
                      className="bg-[#edf3f8] rounded-[24px] p-8 w-full max-w-[550px] flex flex-col justify-between border border-transparent hover:border-[#7873BE]/20 transition-all shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4 border-b border-gray-200/60 pb-3">
                          <h3 className="text-[16px] font-bold text-[#2D2A4B]">
                            {serviceName}
                          </h3>
                          <span className="text-[15px] font-semibold text-[#7873BE]">
                            {servicePrice} ₽
                          </span>
                        </div>

                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-9 h-9 flex items-center justify-center bg-white rounded-lg shadow-xs">
                            <span className="text-sm">📅</span>
                          </div>
                          <span className="text-[14px] font-medium text-[#2D2A4B]/90">
                            {booking.date} в {booking.time}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 mb-6">
                          {/* ИСПРАВЛЕНО: Удалены кавычки вокруг фигурных скобок */}
                          <img
                            src={masterAvatar}
                            alt={masterName}
                            className="w-9 h-9 rounded-full object-cover shadow-xs"
                          />
                          <div>
                            <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Мастер</p>
                            <p className="text-[14px] font-semibold text-[#2D2A4B]/90">{masterName}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => navigate(`/profile/info`)}
                          className="bg-[#7873BE] text-white text-[14px] font-medium px-6 py-2.5 rounded-xl hover:bg-[#6762af] transition shadow-sm"
                        >
                          Перенести
                        </button>

                        <button
                          onClick={async () => {
                            if (window.confirm('Вы уверены, что хотите отменить запись?')) {
                              await cancelBooking(booking.id);
                            }
                          }}
                          className="bg-white border border-[#7873BE] text-[#7873BE] text-[14px] font-medium px-6 py-2.5 rounded-xl hover:bg-gray-50 transition"
                        >
                          Отменить
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="hidden lg:flex flex-1 justify-end w-full lg:sticky lg:top-6">
              <img
                src="/src/assets/images/account_first.svg"
                alt="Иллюстрация"
                className="max-w-md w-full object-contain"
              />
            </div>
          </div>
        )}

        {/* ТАБ: ДЕТАЛИ СЕССИИ (INFO) */}
        {tab === 'info' && (
          <div className="flex flex-col md:flex-row items-stretch justify-start gap-8 w-full max-w-5xl">

            {!currentBooking ? (
              <div className="bg-[#edf3f8] rounded-[24px] p-10 text-center text-gray-500 font-medium w-full max-w-[460px]">
                Активные сессии не найдены
              </div>
            ) : (() => {
              const sessionDate = new Date(currentBooking.isoDate || currentBooking.date);
              const today = new Date();

              today.setHours(0, 0, 0, 0);
              const sessionDateZero = new Date(sessionDate);
              sessionDateZero.setHours(0, 0, 0, 0);

              const diffTime = sessionDateZero.getTime() - today.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

              let daysLeftText = '';
              if (diffDays < 0) daysLeftText = 'Сессия уже прошла';
              else if (diffDays === 0) daysLeftText = 'Сессия сегодня';
              else if (diffDays === 1) daysLeftText = 'До сессии 1 день';
              else if (diffDays > 1 && diffDays < 5) daysLeftText = `До сессии ${diffDays} дня`;
              else daysLeftText = `До сессии ${diffDays} дней`;

              const getTileClassName = ({ date, view }) => {
                if (view !== 'month') return null;
                const currentDateTime = date.getTime();
                if (currentDateTime === sessionDateZero.getTime()) {
                  return 'bg-important-session text-white rounded-full font-bold';
                }
                if (currentDateTime === today.getTime()) {
                  return 'bg-current-day text-[#7873BE] rounded-full font-bold';
                }
                if (currentDateTime > today.getTime() && currentDateTime < sessionDateZero.getTime()) {
                  return 'bg-range-day text-[#7873BE] rounded-full';
                }
                return null;
              };

              // Вычисляем данные мастера для вкладки info
              const infoMasterName = currentBooking.specialist?.name || currentBooking.specialistName || 'Мастер';
              const infoMasterAvatar = currentBooking.specialist?.avatar || currentBooking.specialistAvatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face';

              return (
                <>
                  <div className="bg-[#F8FAFC] rounded-[24px] p-10 flex-1 max-w-[440px] flex flex-col justify-between min-h-[380px]">
                    <div>
                      <p className="text-[18px] font-bold text-[#2D2A4B] mb-4">Ваш специалист:</p>
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                          {/* ИСПРАВЛЕНО: Заменено с хардкода на динамическую переменную infoMasterAvatar */}
                          <img
                            src={infoMasterAvatar}
                            alt={infoMasterName}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          <span className="text-[16px] font-medium text-gray-600">
                            {infoMasterName}
                          </span>
                        </div>
                        <button className="border border-[#7873BE] text-[#7873BE] text-[14px] font-medium px-5 py-2 rounded-xl hover:bg-purple-50/50 transition">
                          Поменять
                        </button>
                      </div>

                      <p className="text-[18px] font-bold text-[#2D2A4B] mb-4">Ближайший сеанс:</p>
                      <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-xs border border-gray-100">
                          <span className="text-lg">📅</span>
                        </div>
                        <span className="text-[16px] font-semibold text-[#2D2A4B]">
                          {currentBooking.date}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <button className="bg-[#7873BE] text-white text-[15px] font-medium px-8 py-3 rounded-xl hover:bg-[#6762af] transition shadow-xs flex-1 text-center">
                        Перенести
                      </button>
                      <button
                        onClick={async () => {
                          if (window.confirm('Вы уверены, что хотите отменить запись?')) {
                            await cancelBooking(currentBooking.id);
                            navigate('/profile/scheduled');
                          }
                        }}
                        className="bg-white border border-[#7873BE] text-[#7873BE] text-[15px] font-medium px-6 py-3 rounded-xl hover:bg-gray-50 transition flex-1 text-center"
                      >
                        Отменить
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] rounded-[24px] p-10 flex-1 max-w-[440px] flex flex-col justify-start custom-calendar-wrapper">
                    <h3 className="text-[20px] font-bold text-[#2D2A4B] mb-6 text-left">
                      {daysLeftText}
                    </h3>

                    <Calendar
                      value={sessionDate}
                      tileClassName={getTileClassName}
                      locale="ru-RU"
                      showNavigation={true}
                      prev2Label={null}
                      next2Label={null}
                    />
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* ТАБ: АРХИВ */}
        {tab === 'archive' && (
          <div className="space-y-4 max-w-5xl">
            {!bookingsArchive || bookingsArchive.length === 0 ? (
              <div className="text-gray-400 text-center py-12">
                История сеансов пуста
              </div>
            ) : (
              bookingsArchive.map((booking) => {
                const masterName = booking.specialist?.name || booking.specialistName || 'Мастер';
                const masterAvatar = booking.specialist?.avatar || booking.specialistAvatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face';
                const serviceName = booking.service?.name || booking.serviceName || 'Услуга';

                return (
                  <div
                    key={booking.id}
                    className="bg-[#edf3f8] rounded-[20px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                  >
                    <div className="flex items-center gap-4">
                      <img src="/src/assets/images/calendar_second.svg" alt="Календарь" />
                      <div>
                        <p className="text-[15px] font-bold text-[#2D2A4B]">{serviceName}</p>
                        <p className="text-[13px] text-gray-500 mt-0.5">{booking.date} в {booking.time}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <img src={masterAvatar} alt={masterName} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <p className="text-[15px] font-medium text-[#2D2A4B]">Ваш специалист:</p>
                        <p className="text-[14px] text-gray-500 mt-0.5">{masterName}</p>
                      </div>
                    </div>

                    <div className="flex items-center sm:justify-end">
                      <button className="text-[#7873BE] text-[14px] font-medium hover:underline">
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

      </div>
    </div>
  );
}