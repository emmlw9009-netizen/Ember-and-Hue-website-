<?php
// Ember & Hue: delivers demo and waitlist requests by email, straight from the Hostinger server.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply($ok, $code = 200, $msg = '') {
  http_response_code($code);
  echo json_encode(['success' => $ok ? 'true' : 'false', 'message' => $msg]);
  exit;
}
function clean_line($s, $max) { return mb_substr(trim(preg_replace('/[\r\n\t]+/', ' ', (string)$s)), 0, $max); }

header_remove('X-Powered-By');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(false, 405, 'Use POST.');

// Only our own pages may use this. Browsers always send Origin with a POST, and the JSON
// content type means other websites' pages cannot call it from a visitor's browser.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (!in_array($origin, ['https://emberandhue.com', 'https://www.emberandhue.com'], true)) reply(false, 403, 'Not allowed.');
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) reply(false, 415, 'Send JSON.');
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) reply(false, 413, 'Too large.');

$raw = file_get_contents('php://input', false, null, 0, 20001);
if (strlen($raw) > 20000) reply(false, 413, 'Too large.');
$data = json_decode($raw, true, 4);
if (!is_array($data) || count($data) > 40) reply(false, 400, 'Bad request.');

// Spam bots fill the hidden field: pretend it worked and send nothing.
if (!empty($data['_honey'])) reply(true);

// Counts sends in a small file, locked so that many requests at once cannot slip past.
// Returns false when the limit for the last hour is reached (or the counter cannot be used).
function take_slot($file, $limit, $now) {
  $fh = @fopen($file, 'c+');
  if (!$fh) return false;
  if (!flock($fh, LOCK_EX)) { fclose($fh); return false; }
  $times = array_filter(array_map('intval', explode(',', (string)stream_get_contents($fh))), function ($t) use ($now) { return $t > $now - 3600; });
  $ok = count($times) < $limit;
  if ($ok) {
    $times[] = $now;
    ftruncate($fh, 0); rewind($fh); fwrite($fh, implode(',', $times)); fflush($fh);
  }
  flock($fh, LOCK_UN); fclose($fh);
  return $ok;
}

// At most 8 requests per visitor per hour, and 40 per hour from the whole site, so a flood
// from many addresses cannot use up the hosting plan's email allowance.
$ip = preg_replace('/[^0-9a-f:.]/i', '', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
$now = time();
$all = sys_get_temp_dir() . '/eh_send_all';
if (!take_slot(sys_get_temp_dir() . '/eh_send_' . md5($ip), 8, $now)) reply(false, 429, 'Too many requests. Try again later.');
if (!take_slot($all, 40, $now)) reply(false, 429, 'Too many requests. Try again later.');

// Now and then, clear out per-visitor counters older than two hours.
if (mt_rand(1, 50) === 1) {
  foreach ((array)glob(sys_get_temp_dir() . '/eh_send_*') as $old) {
    if ($old !== $all && @filemtime($old) < $now - 7200) @unlink($old);
  }
}

$lines = [];
foreach ($data as $key => $value) {
  if (!is_string($key) || $key === '' || $key[0] === '_' || is_array($value) || is_object($value)) continue;
  $label = clean_line($key, 60);
  $text = mb_substr(str_replace("\r", '', trim((string)$value)), 0, 2000);
  $lines[] = $label . ': ' . ($text === '' ? '(not given)' : $text);
}
if (!$lines) reply(false, 400, 'Nothing to send.');

$to = 'emberandhue22@gmail.com';
$subject = clean_line($data['_subject'] ?? 'New website request', 150);
// Requires DNS on emberandhue.com: SPF "v=spf1 include:_spf.mail.hostinger.com ... ~all"
// (Hostinger PHP mail goes out via its relays), no null MX, DMARC not set to reject.
$host = 'emberandhue.com';
$from = 'website@emberandhue.com';

$body = implode("\n", $lines) . "\n\n--\nSent from " . $host . ' on ' . date('M j, Y g:i A T') . "\nReply to this email to answer them directly.\n";
$headers = 'From: Ember & Hue Website <' . $from . ">\r\n"
         . "MIME-Version: 1.0\r\n"
         . "Content-Type: text/plain; charset=UTF-8\r\n";
$replyTo = $data['_replyto'] ?? '';
if (is_string($replyTo) && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers .= 'Reply-To: ' . $replyTo . "\r\n";

$sent = @mail($to, '=?UTF-8?B?' . base64_encode('Ember & Hue website: ' . $subject) . '?=', $body, $headers, '-f' . $from);
if (!$sent) reply(false, 500, 'The server could not send the email.');
reply(true);
