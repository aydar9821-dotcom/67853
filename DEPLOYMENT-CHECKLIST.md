# Запуск Eurasia Line без потери заявок

## 1. Хостинг

- PHP 8.1 или новее, расширения cURL, JSON и OpenSSL.
- HTTPS включён, домен `eurasialine.kz` направлен на этот каталог.
- Выполнить `composer install --no-dev --optimize-autoloader` в корне сайта.
- Секреты не загружать в GitHub и не размещать в публичной папке.

## 2. Почта и журнал

- Создать SMTP-ящик `info@eurasialine.kz` и заполнить переменные из `.env.example` в панели хостинга.
- `EURASIA_MAIL_FROM` должен быть адресом на домене `eurasialine.kz`.
- `EURASIA_LEAD_LOG_PATH` и `EURASIA_TECH_LOG_PATH` указать вне public_html/www.
- Выдать PHP-процессу право записи только в каталог журналов.
- При необходимости создать Telegram-бота, добавить его в нужный чат и заполнить `EURASIA_TELEGRAM_BOT_TOKEN` и `EURASIA_TELEGRAM_CHAT_ID`.
- Отправить тестовую обычную и инвесторскую заявку; проверить письмо, Telegram, два журнала и сообщение об успехе на сайте.

## 3. DNS почты

- Настроить SPF по инструкции почтового провайдера.
- Включить DKIM и добавить выданную TXT-запись.
- Добавить DMARC сначала в режиме мониторинга, затем ужесточить политику после проверки отчётов.
- Проверить, что письма не попадают в спам и `From` совпадает с доменом.

## 4. Google Analytics

- Открыть [Google Tag Manager](https://tagmanager.google.com/) и выбрать контейнер `GTM-K7PD4Z38`.
- Создать Google tag с Measurement ID `G-CNS85RGPHY`, триггер — All Pages.
- Создать теги GA4 Event для событий `generate_lead`, `investor_lead`, `form_start`, `investor_form_start`, `form_error`, `phone_click`, `whatsapp_click`, `document_open`.
- В Preview проверить события без передачи телефона, имени, email или текста заявки.
- Опубликовать контейнер и проверить Realtime/DebugView в [Google Analytics](https://analytics.google.com/).
- Отметить `generate_lead` и `investor_lead` как ключевые события.

## 5. Контроль перед публикацией

- Получить письменное разрешение на каждое фото, письмо и логотип партнёра.
- Провести юридическую проверку страницы для инвесторов; сайт не принимает деньги и не обещает доходность.
- Проверить формы на телефоне и компьютере, ссылки на документы, карту, переключение RU/EN/中文, canonical/hreflang и `sitemap.xml`.
- Не включать `EURASIA_FORM_DRY_RUN=1` в рабочей среде.
