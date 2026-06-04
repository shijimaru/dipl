import { Router } from 'express';
import { User, Service, Specialist, Booking } from './db.js';

const router = Router();

router.get('/services', async (req, res) => {
  try {
    const services = await Service.findAll();
    res.json(services);
  } catch (error) {
    console.error('Критическая ошибка в GET /api/services:', error);
    res.status(500).json({ error: 'Ошибка сервера при получении списка услуг', details: error.message });
  }
});

router.get('/specialists', async (req, res) => {
  try {
    const specialists = await Specialist.findAll();
    res.json(specialists);
  } catch (error) {
    console.error('Критическая ошибка в GET /api/specialists:', error);
    res.status(500).json({ error: 'Ошибка сервера при получении списка специалистов' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
    res.json(user);
  } catch (error) {
    console.error('Ошибка получения пользователя:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// МОДЕРНИЗИРОВАННЫЙ РОУТ РЕГИСТРАЦИИ
router.post('/auth/register', async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    if (!name || !phone || !email) {
      return res.status(400).json({ error: 'Имя, телефон и email обязательны' });
    }

    const existingUser = await User.findOne({ where: { phone: phone.trim() } });
    if (existingUser) {
      return res.status(400).json({ error: 'Пользователь с таким номером уже существует' });
    }

    const newUser = await User.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase()
    });

    res.status(201).json(newUser);
  } catch (error) {
    console.error('Критический сбой сохранения User в БД:', error);
    res.status(400).json({ error: 'Ошибка валидации базы данных', details: error.message });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { phone, code } = req.body;
    if (!phone) return res.status(400).json({ error: 'Укажите номер телефона' });

    const user = await User.findOne({ where: { phone: phone.trim() } });
    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });

    if (!code) return res.json({ success: true, message: 'Код отправлен' });

    if (code !== '1234') return res.status(400).json({ error: 'Неверный код' });

    res.json(user);
  } catch (error) {
    console.error('Ошибка авторизации:', error);
    res.status(500).json({ error: 'Ошибка авторизации' });
  }
});

router.post('/bookings', async (req, res) => {
  try {
    // Добавляем userId в деструктуризацию
    const { userId, serviceId, specialistId, date, time, clientName, clientPhone } = req.body;

    // Валидация: userId теперь тоже проверяется на существование
    if (!userId || !serviceId || !specialistId || !date || !time || !clientName || !clientPhone) {
      return res.status(400).json({ error: 'Заполнены не все обязательные поля, включая ID пользователя' });
    }

    const service = await Service.findByPk(Number(serviceId));
    const specialist = await Specialist.findByPk(Number(specialistId));

    if (!service || !specialist) {
      return res.status(404).json({ error: 'Выбранная услуга или специалист не найдены' });
    }

    // Создаем запись на основе данных, пришедших ИСКЛЮЧИТЕЛЬНО с фронтенда
    const newBooking = await Booking.create({
      userId: Number(userId), 
      serviceId: Number(serviceId),
      specialistId: Number(specialistId),
      date,
      time,
      clientName,  
      clientPhone, 
      status: 'Ожидает оплаты'
    });

    return res.status(201).json(newBooking);
  } catch (error) {
    console.error('Ошибка создания прямого бронирования:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера при сохранении записи' });
  }
});

router.post('/bookings/:id/pay', async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ error: "Запись не найдена" });

    booking.status = "Оплачено";
    await booking.save();
    res.json({ success: true, booking });
  } catch (error) {
    console.error('Ошибка оплаты бронирования:', error);
    res.status(500).json({ error: 'Ошибка при проведении оплаты' });
  }
});

// ПОЛУЧЕНИЕ БРОНИРОВАНИЙ ПОЛЬЗОВАТЕЛЯ С ВКЛЮЧЕНИЕМ СВЯЗАННЫХ МОДЕЛЕЙ
router.get('/bookings/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const bookings = await Booking.findAll({
      where: { userId: Number(userId) },
      include: [
        { model: Service, as: 'Service' },     // Имя алиаса должно совпадать с вашими настройками associations в Sequelize
        { model: Specialist, as: 'Specialist' } // Имя алиаса должно совпадать с вашими настройками associations в Sequelize
      ],
      order: [['date', 'DESC'], ['time', 'DESC']] // Сортировка от новых к старым
    });

    // Возвращаем пустой массив, если записей нет, вместо 404 (для фронтенда это валидный кейс)
    res.json(bookings);
  } catch (error) {
    console.error('Критическая ошибка в GET /api/bookings/user/:userId:', error);
    res.status(500).json({ 
      error: 'Ошибка сервера при получении бронирований пользователя', 
      details: error.message 
    });
  }
});

// ОБНОВЛЕНИЕ СТАТУСА БРОНИРОВАНИЯ (ОТМЕНА)
router.patch('/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await Booking.findByPk(id);
    if (!booking) {
      return res.status(404).json({ error: 'Бронирование не найдено' });
    }

    // Валидация передаваемого статуса (опционально, но рекомендуется)
    if (status) {
      booking.status = status;
      await booking.save();
    }

    res.json(booking);
  } catch (error) {
    console.error('Критическая ошибка в PATCH /api/bookings/:id:', error);
    res.status(500).json({ 
      error: 'Ошибка сервера при обновлении статуса бронирования' 
    });
  }
});

export default router;