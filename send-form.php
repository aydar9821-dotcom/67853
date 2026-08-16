<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function env_value(string $name, string $fallback = ''): string
{
    $value = getenv($name);
    return $value === false ? $fallback : trim((string) $value);
}

function clean_text(mixed $value, int $maxLength): string
{
    $text = trim(strip_tags((string) $value));
    $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $text) ?? '';
    return function_exists('mb_substr') ? mb_substr($text, 0, $maxLength) : substr($text, 0, $maxLength);
}

function mask_phone(string $phone): string
{
    $digits = preg_replace('/\D+/', '', $phone) ?? '';
    return strlen($digits) > 4 ? str_repeat('*', strlen($digits) - 4) . substr($digits, -4) : '****';
}

function append_json_line(string $path, array $data): bool
{
    $directory = dirname($path);
    if (!is_dir($directory) && !@mkdir($directory, 0700, true) && !is_dir($directory)) return false;
    $line = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    return $line !== false && @file_put_contents($path, $line . PHP_EOL, FILE_APPEND | LOCK_EX) !== false;
}

function send_telegram(string $token, string $chatId, string $text): bool
{
    if ($token === '' || $chatId === '' || !function_exists('curl_init')) return false;
    $curl = curl_init('https://api.telegram.org/bot' . rawurlencode($token) . '/sendMessage');
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query(['chat_id' => $chatId, 'text' => $text, 'disable_web_page_preview' => 'true']),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded'],
    ]);
    curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    return $status >= 200 && $status < 300;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'code' => 'method_not_allowed']);
}

$contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
$input = $_POST;
if (str_contains($contentType, 'application/json')) {
    $decoded = json_decode((string) file_get_contents('php://input'), true);
    if (is_array($decoded)) $input = $decoded;
}

if (clean_text($input['website'] ?? '', 120) !== '') respond(200, ['ok' => true, 'lead_id' => 'accepted']);

$allowedOrigin = rtrim(env_value('EURASIA_ALLOWED_ORIGIN', 'https://eurasialine.kz'), '/');
$origin = rtrim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''), '/');
if ($origin !== '' && $allowedOrigin !== '' && !hash_equals($allowedOrigin, $origin)) {
    respond(403, ['ok' => false, 'code' => 'origin_rejected']);
}

$clientIp = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rateKey = hash_hmac('sha256', $clientIp, env_value('EURASIA_RATE_SECRET', 'replace-this-secret'));
$rateFile = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'eurasia-lead-' . $rateKey;
$lastSubmit = is_file($rateFile) ? (int) @file_get_contents($rateFile) : 0;
if ($lastSubmit > 0 && time() - $lastSubmit < 15) {
    respond(429, ['ok' => false, 'code' => 'rate_limited', 'message' => 'Повторите отправку через несколько секунд.']);
}

$name = clean_text($input['name'] ?? '', 120);
$phone = clean_text($input['phone'] ?? '', 60);
$service = clean_text($input['service'] ?? ($input['request'] ?? ($input['direction'] ?? '')), 180);
$formKind = clean_text($input['form_kind'] ?? 'lead', 24) === 'investor' ? 'investor' : 'lead';
$contactMethod = clean_text($input['contactMethod'] ?? '', 80);
$consent = clean_text($input['consent'] ?? '', 80);
$phoneDigits = preg_replace('/\D+/', '', $phone) ?? '';

if ($phone === '' || strlen($phoneDigits) < 10 || $consent === '') {
    respond(422, ['ok' => false, 'code' => 'validation_error', 'message' => 'Проверьте телефон и согласие на обработку данных.']);
}
if ($formKind === 'lead' && $service === '') {
    respond(422, ['ok' => false, 'code' => 'validation_error', 'message' => 'Выберите направление проекта.']);
}
if ($formKind === 'investor' && ($name === '' || $contactMethod === '')) {
    respond(422, ['ok' => false, 'code' => 'validation_error', 'message' => 'Укажите имя и удобный способ связи.']);
}

$fields = [];
foreach ([
    'name' => 120, 'phone' => 60, 'email' => 180, 'company' => 180, 'service' => 180,
    'request' => 180, 'city' => 180, 'deadline' => 180, 'source' => 900,
    'tender_url' => 900, 'message' => 3000, 'investorType' => 120, 'amount' => 180,
    'direction' => 180, 'term' => 180, 'contactMethod' => 120, 'comment' => 3000,
] as $key => $limit) {
    $value = clean_text($input[$key] ?? '', $limit);
    if ($value !== '') $fields[$key] = $value;
}

if (isset($fields['email']) && !filter_var($fields['email'], FILTER_VALIDATE_EMAIL)) {
    respond(422, ['ok' => false, 'code' => 'validation_error', 'message' => 'Проверьте адрес электронной почты.']);
}

$leadId = gmdate('Ymd-His') . '-' . bin2hex(random_bytes(3));
$createdAt = gmdate(DATE_ATOM);
$sourcePage = clean_text($input['source_page'] ?? '', 220);
$sourceUrl = clean_text($input['source_url'] ?? '', 1000);
$language = clean_text($input['language'] ?? 'ru', 10);
$firstTouch = json_decode(clean_text($input['first_touch'] ?? '{}', 4000), true);
$currentTouch = json_decode(clean_text($input['current_touch'] ?? '{}', 4000), true);
$lead = [
    'id' => $leadId, 'created_at' => $createdAt, 'kind' => $formKind, 'language' => $language,
    'source_page' => $sourcePage, 'source_url' => $sourceUrl, 'fields' => $fields,
    'first_touch' => is_array($firstTouch) ? $firstTouch : [],
    'current_touch' => is_array($currentTouch) ? $currentTouch : [],
];

$labels = [
    'name' => 'Имя', 'phone' => 'Телефон', 'email' => 'Email', 'company' => 'Компания',
    'service' => 'Направление', 'request' => 'Направление', 'city' => 'Город / объект',
    'deadline' => 'Срок', 'source' => 'Ссылка', 'tender_url' => 'Ссылка', 'message' => 'Комментарий',
    'investorType' => 'Тип инвестора', 'amount' => 'Сумма', 'direction' => 'Направление',
    'term' => 'Срок участия', 'contactMethod' => 'Способ связи', 'comment' => 'Комментарий',
];
$title = $formKind === 'investor' ? 'Новая заявка инвестора' : 'Новая заявка с сайта';
$lines = [$title . ' #' . $leadId, 'Время UTC: ' . $createdAt];
foreach ($fields as $key => $value) $lines[] = ($labels[$key] ?? $key) . ': ' . $value;
if ($sourceUrl !== '') $lines[] = 'Страница: ' . $sourceUrl;
$plainText = implode("\n", $lines);
$htmlRows = '';
foreach ($fields as $key => $value) {
    $htmlRows .= '<tr><th align="left" style="padding:6px 12px 6px 0">' . htmlspecialchars($labels[$key] ?? $key, ENT_QUOTES, 'UTF-8') . '</th><td style="padding:6px 0">' . nl2br(htmlspecialchars($value, ENT_QUOTES, 'UTF-8')) . '</td></tr>';
}
$htmlBody = '<h2>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . ' #' . htmlspecialchars($leadId, ENT_QUOTES, 'UTF-8') . '</h2><table>' . $htmlRows . '</table><p>Страница: ' . htmlspecialchars($sourceUrl, ENT_QUOTES, 'UTF-8') . '</p>';

$dryRun = env_value('EURASIA_FORM_DRY_RUN') === '1';
$emailSent = false;
$telegramSent = false;
$mailError = '';

if ($dryRun) {
    $emailSent = true;
} else {
    $autoload = __DIR__ . '/vendor/autoload.php';
    if (is_file($autoload)) {
        require $autoload;
        try {
            $mail = new PHPMailer\PHPMailer\PHPMailer(true);
            $mail->isSMTP();
            $mail->Host = env_value('EURASIA_SMTP_HOST');
            $mail->SMTPAuth = true;
            $mail->Username = env_value('EURASIA_SMTP_USERNAME');
            $mail->Password = env_value('EURASIA_SMTP_PASSWORD');
            $mail->Port = (int) env_value('EURASIA_SMTP_PORT', '587');
            $encryption = strtolower(env_value('EURASIA_SMTP_ENCRYPTION', 'tls'));
            $mail->SMTPSecure = $encryption === 'ssl' ? PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS : PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
            $mail->CharSet = 'UTF-8';
            $from = env_value('EURASIA_MAIL_FROM', 'info@eurasialine.kz');
            $to = env_value('EURASIA_MAIL_TO', 'info@eurasialine.kz');
            $mail->setFrom($from, 'Eurasia Line Website');
            $mail->addAddress($to);
            if (isset($fields['email'])) $mail->addReplyTo($fields['email'], $name !== '' ? $name : 'Website lead');
            $mail->isHTML(true);
            $mail->Subject = $title . ' #' . $leadId;
            $mail->Body = $htmlBody;
            $mail->AltBody = $plainText;
            $emailSent = $mail->send();
        } catch (Throwable $error) {
            $mailError = get_class($error);
        }
    } else {
        $mailError = 'mailer_not_installed';
    }
    $telegramSent = send_telegram(env_value('EURASIA_TELEGRAM_BOT_TOKEN'), env_value('EURASIA_TELEGRAM_CHAT_ID'), $plainText);
}

$secureLeadPath = env_value('EURASIA_LEAD_LOG_PATH', dirname(__DIR__) . DIRECTORY_SEPARATOR . 'eurasia-line-private' . DIRECTORY_SEPARATOR . 'leads.ndjson');
$journalStored = append_json_line($secureLeadPath, $lead);
$technicalLogPath = env_value('EURASIA_TECH_LOG_PATH', dirname(__DIR__) . DIRECTORY_SEPARATOR . 'eurasia-line-private' . DIRECTORY_SEPARATOR . 'delivery.ndjson');
$technicalStored = append_json_line($technicalLogPath, [
    'id' => $leadId, 'created_at' => $createdAt, 'kind' => $formKind, 'phone_masked' => mask_phone($phone),
    'journal' => $journalStored, 'email' => $emailSent, 'telegram' => $telegramSent, 'error' => $mailError,
]);

if (!$dryRun && !$emailSent && !$telegramSent) {
    respond(503, ['ok' => false, 'code' => 'delivery_unavailable', 'message' => 'Заявка не доставлена. Напишите нам в WhatsApp.']);
}
if (!$technicalStored || !$journalStored) {
    respond(503, ['ok' => false, 'code' => 'journal_unavailable', 'message' => 'Заявка не зафиксирована. Напишите нам в WhatsApp.']);
}

@file_put_contents($rateFile, (string) time(), LOCK_EX);
respond(200, ['ok' => true, 'lead_id' => $leadId]);
