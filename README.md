# PAXATA — бутик-отель (React)

Многостраничный сайт: Главная (видео-hero), О нас, 2D-комнаты, Номера (+ страница номера), Мероприятия, СПА и ресторан, Галерея, Контакты, Админ-панель.
Тёмная/светлая тема, языки RU / EN / UZ (переключатели в шапке и в админке, выбор запоминается).

## Запуск
```
npm install
npm run dev      # http://localhost:5173
npm run build    # готовый сайт в dist/ (открывается и просто двойным кликом по dist/index.html)
```

## Подключение Supabase
1. Создайте проект на supabase.com.
2. Dashboard → SQL Editor → вставьте и выполните `supabase/schema.sql` (таблицы rooms, bookings, messages, admins, политики RLS, триггеры, 24 номера).
3. Authentication → Users → Add user: email и пароль администратора. Затем в SQL Editor выполните (со своим email):
   `insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';`
4. Скопируйте `.env.example` в `.env` и вставьте две строки `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY` из окна Supabase «Connect» (publishable/anon-ключ публичный, доступ защищён RLS; secret/service_role ключ сюда не вставляйте).
5. `npm run dev` или `npm run build` — сайт и админка теперь работают с базой.

Без `.env` сайт работает в локальном демо-режиме (localStorage, вход salom / 0000).
Гости могут только создавать заявки и сообщения; цена, число ночей и статус заявки считаются на сервере (триггер). Читать и менять данные может только пользователь из таблицы `admins`.

## Админ-панель
Адрес: `#/admin` (ссылка «Админ-панель» в футере). С Supabase — вход по email/паролю админа; в демо-режиме логин `salom`, пароль `0000`.
Разделы: Обзор, Номера (поиск, фильтры, правка, скрыть/вернуть), Заявки (подтвердить/отклонить), Сообщения, Настройки.


## Структура
- `src/i18n/` — словари ru.js, en.js, uz.js
- `src/pages/` — страницы сайта; `src/admin/` — админ-панель
- `src/store.js` — данные и действия; `src/supabase.js` — клиент Supabase (REST + Auth, без зависимостей); `src/data.js` — каталог номеров
- `supabase/schema.sql` — схема БД (генерируется `npm run schema`)
- `src/styles/app.css` — стили и темы (переменные CSS)
- `public/video/hero.mp4` — видео главной; `public/img/` — фото
