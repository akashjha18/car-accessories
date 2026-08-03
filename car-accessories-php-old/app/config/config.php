<?php
/**
 * Global configuration constants.
 * Loaded once at the start of every request via public/index.php
 */

// Change this if your folder name differs
define('BASE_URL', 'http://localhost/car-accessories/public');

define('APP_ENV', 'development'); // change to 'production' on live server

// Absolute filesystem paths (auto-detected, no need to edit)
define('ROOT_PATH', dirname(__DIR__, 2));          // project root
define('APP_PATH', ROOT_PATH . '/app');
define('UPLOAD_PATH', ROOT_PATH . '/public/uploads');
define('UPLOAD_URL', BASE_URL . '/uploads');

// Error display — OFF in production, ON in development
if (APP_ENV === 'development') {
    ini_set('display_errors', 1);
    error_reporting(E_ALL);
} else {
    ini_set('display_errors', 0);
    error_reporting(0);
}

// Session security settings — must run before session_start()
ini_set('session.cookie_httponly', 1);
ini_set('session.use_strict_mode', 1);
// Enable the line below once you're on HTTPS (live server)
// ini_set('session.cookie_secure', 1);
