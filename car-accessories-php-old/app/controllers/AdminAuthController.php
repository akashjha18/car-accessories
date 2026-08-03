<?php

require_once APP_PATH . '/models/Admin.php';

class AdminAuthController extends Controller
{
    private Admin $adminModel;

    public function __construct()
    {
        $this->adminModel = new Admin();
    }

    public function showLogin(): void
    {
        // Already logged in? Skip straight to the dashboard.
        if (!empty($_SESSION['admin_id'])) {
            $this->redirect('/admin/products');
            return;
        }

        $this->view('admin.auth.login', [
            'pageTitle' => 'Admin Login',
            'error'     => null,
        ]);
    }

    public function login(): void
    {
        if (!csrf_verify($_POST['csrf_token'] ?? '')) {
            http_response_code(419);
            die('Invalid or expired form submission. Please go back and try again.');
        }

        if (!login_rate_limit_check()) {
            $this->view('admin.auth.login', [
                'pageTitle' => 'Admin Login',
                'error'     => 'Too many failed attempts. Please wait 60 seconds and try again.',
            ]);
            return;
        }

        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';

        $admin = $this->adminModel->findByEmail($email);

        // Deliberately generic error message — never reveal whether the
        // email exists or the password was wrong (prevents user enumeration).
        if (!$admin || !password_verify($password, $admin['password'])) {
            login_rate_limit_register_failure();
            $this->view('admin.auth.login', [
                'pageTitle' => 'Admin Login',
                'error'     => 'Invalid email or password.',
            ]);
            return;
        }

        login_rate_limit_reset();

        // Regenerate session ID on login to prevent session fixation attacks
        session_regenerate_id(true);

        $_SESSION['admin_id'] = $admin['id'];
        $_SESSION['admin_name'] = $admin['name'];
        $_SESSION['admin_role'] = $admin['role'];

        $this->adminModel->updateLastLogin($admin['id']);

        $this->redirect('/admin/products');
    }

    public function logout(): void
    {
        $_SESSION = [];
        session_destroy();
        $this->redirect('/admin/login');
    }
}
