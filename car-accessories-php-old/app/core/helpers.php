<?php
/**
 * Shared helper functions used across controllers.
 * Keeping these here avoids duplicating CSRF/slug/upload logic in every controller (DRY).
 */

/**
 * Generate (or reuse) a CSRF token for the current session.
 */
function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Verify a submitted CSRF token against the session token.
 * Use this at the top of every POST handler that changes data.
 */
function csrf_verify(string $submittedToken): bool
{
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $submittedToken);
}

/**
 * Auth guard — call this at the top of every admin controller method
 * that should require a logged-in admin. Redirects to login if not authenticated.
 */
function require_admin_auth(): void
{
    if (empty($_SESSION['admin_id'])) {
        header('Location: ' . BASE_URL . '/admin/login');
        exit;
    }
}

/**
 * Simple session-based login rate limiting.
 * Locks out further attempts for 60 seconds after 5 failed tries.
 * (A DB- or IP-based limiter is stronger for production, but this stops
 * casual brute-forcing without needing extra infrastructure.)
 */
function login_rate_limit_check(): bool
{
    $attempts = $_SESSION['login_attempts'] ?? 0;
    $lockedUntil = $_SESSION['login_locked_until'] ?? 0;

    if ($attempts >= 5 && time() < $lockedUntil) {
        return false; // still locked out
    }

    if (time() >= $lockedUntil) {
        // lockout window passed — reset counter
        $_SESSION['login_attempts'] = 0;
    }

    return true;
}

function login_rate_limit_register_failure(): void
{
    $_SESSION['login_attempts'] = ($_SESSION['login_attempts'] ?? 0) + 1;
    if ($_SESSION['login_attempts'] >= 5) {
        $_SESSION['login_locked_until'] = time() + 60; // 60 second lockout
    }
}

function login_rate_limit_reset(): void
{
    unset($_SESSION['login_attempts'], $_SESSION['login_locked_until']);
}

/**
 * Convert a product name into a URL-safe slug.
 * "Car Seat Cover (Black)" -> "car-seat-cover-black"
 */
function slugify(string $text): string
{
    $text = strtolower(trim($text));
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    return trim($text, '-');
}

/**
 * Validate and move an uploaded product image.
 * Returns the stored filename on success, or throws an Exception with a
 * user-facing message on failure (caller should catch and display it).
 */
function handle_product_image_upload(array $file): string
{
    $allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    $maxSizeBytes = 2 * 1024 * 1024; // 2MB

    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new Exception('Image upload failed. Please try again.');
    }

    if ($file['size'] > $maxSizeBytes) {
        throw new Exception('Image must be smaller than 2MB.');
    }

    // Verify the ACTUAL file content type, not just the extension (prevents
    // disguised malicious files like a .php renamed to .jpg)
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);

    if (!in_array($mimeType, $allowedTypes, true)) {
        throw new Exception('Only JPG, PNG, or WEBP images are allowed.');
    }

    $extensionMap = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $extension = $extensionMap[$mimeType];

    // Generate a random filename — never trust the original filename
    $filename = bin2hex(random_bytes(16)) . '.' . $extension;
    $destination = UPLOAD_PATH . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        throw new Exception('Could not save the uploaded image.');
    }

    return $filename;
}
