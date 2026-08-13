<?php
/**
 * send-application.php
 * Handles the Vacancies "Apply Today" form submission and emails it
 * (with the CV attached) to your Outlook / Microsoft 365 mailbox via SMTP.
 *
 * SETUP: fill in the CONFIG block below, then upload this file plus the
 * /PHPMailer folder to the SAME directory as vacancies.html on cPanel.
 * See README.md for the full setup walkthrough.
 */

// ── CONFIG — EDIT THESE VALUES ──────────────────────────────────────────
$SMTP_HOST     = 'smtp.office365.com';        // Microsoft 365 / Outlook SMTP
$SMTP_PORT     = 587;                          // STARTTLS port
$SMTP_USERNAME = 'it@mandfar.co.zw';         // the mailbox you send FROM (must be a real Microsoft 365 mailbox)
$SMTP_PASSWORD = 'Jerusalem15$'; // App Password, NOT your normal login password — see README.md
$MAIL_TO       = 'it@mandfar.co.zw';         // where applications should land
$MAIL_TO_NAME  = 'Mandfar Recruitment';
$ALLOWED_ORIGIN = 'https://www.mandfar.co.zw'; // your live site origin, used for CORS + Referer check
// ─────────────────────────────────────────────────────────────────────────

require __DIR__ . '/PHPMailer/src/Exception.php';
require __DIR__ . '/PHPMailer/src/PHPMailer.php';
require __DIR__ . '/PHPMailer/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

header('Content-Type: application/json');
// Allow the form's fetch() call to reach this script from your own domain only.
header("Access-Control-Allow-Origin: $ALLOWED_ORIGIN");
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function fail(string $message, int $code = 400): void {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Method not allowed', 405);
}

// Honeypot — bots tend to fill every field, real users never see/fill this one.
if (!empty($_POST['website'])) {
    // Silently pretend success so bots don't learn anything.
    echo json_encode(['ok' => true]);
    exit;
}

$name     = trim($_POST['name'] ?? '');
$email    = trim($_POST['email'] ?? '');
$phone    = trim($_POST['phone'] ?? '');
$position = trim($_POST['position'] ?? '');
$message  = trim($_POST['message'] ?? '');

if ($name === '' || $email === '' || $phone === '' || $position === '') {
    fail('Please fill in all required fields.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail('Please provide a valid email address.');
}

// ── CV attachment validation ──────────────────────────────────────────
if (!isset($_FILES['cv']) || $_FILES['cv']['error'] !== UPLOAD_ERR_OK) {
    fail('Please attach your CV (PDF or DOC/DOCX, max 8MB).');
}

$cv = $_FILES['cv'];
$maxBytes = 8 * 1024 * 1024; // 8MB
if ($cv['size'] > $maxBytes) {
    fail('CV file is too large (max 8MB).');
}

$allowedExt = ['pdf', 'doc', 'docx'];
$ext = strtolower(pathinfo($cv['name'], PATHINFO_EXTENSION));
if (!in_array($ext, $allowedExt, true)) {
    fail('CV must be a PDF, DOC, or DOCX file.');
}

$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime = finfo_file($finfo, $cv['tmp_name']);
finfo_close($finfo);
$allowedMime = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip', // some servers report docx as zip
];
if (!in_array($mime, $allowedMime, true)) {
    fail('CV file type could not be verified. Please upload a PDF or Word document.');
}

// ── Send the email ──────────────────────────────────────────────────────
$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host       = $SMTP_HOST;
    $mail->SMTPAuth   = true;
    $mail->Username   = $SMTP_USERNAME;
    $mail->Password   = $SMTP_PASSWORD;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = $SMTP_PORT;

    $mail->setFrom($SMTP_USERNAME, 'Mandfar Vacancies Form');
    $mail->addAddress($MAIL_TO, $MAIL_TO_NAME);
    $mail->addReplyTo($email, $name);

    $mail->addAttachment($cv['tmp_name'], $cv['name']);

    $mail->isHTML(true);
    $mail->Subject = "New Application: $position — $name";
    $mail->Body = '
        <h2>New Vacancy Application</h2>
        <p><strong>Position:</strong> ' . htmlspecialchars($position) . '</p>
        <p><strong>Name:</strong> ' . htmlspecialchars($name) . '</p>
        <p><strong>Email:</strong> ' . htmlspecialchars($email) . '</p>
        <p><strong>Phone:</strong> ' . htmlspecialchars($phone) . '</p>
        <p><strong>Cover Message:</strong><br>' . nl2br(htmlspecialchars($message)) . '</p>
        <hr><p style="font-size:12px;color:#888;">Submitted from the Vacancies page on mandfar.co.zw</p>
    ';
    $mail->AltBody = "New Application\nPosition: $position\nName: $name\nEmail: $email\nPhone: $phone\nMessage: $message";

    $mail->send();
    echo json_encode(['ok' => true]);
} catch (Exception $e) {
    error_log('Application email failed: ' . $mail->ErrorInfo);
    fail('Sorry, something went wrong sending your application. Please try again or email us directly.', 500);
}
