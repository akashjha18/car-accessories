<?php
/**
 * Base Controller.
 * Every controller (ProductController, CartController...) extends this.
 * Provides a view() helper to render a template file with variables,
 * keeping HTML out of the controller (separation of presentation from logic).
 */

abstract class Controller
{
    /**
     * Render a view file.
     * @param string $view  dot notation, e.g. "products.show" -> app/views/products/show.php
     * @param array  $data  variables to extract into the view's scope
     */
    protected function view(string $view, array $data = []): void
    {
        extract($data); // makes $data keys available as variables inside the view file

        $viewPath = APP_PATH . '/views/' . str_replace('.', '/', $view) . '.php';

        if (!file_exists($viewPath)) {
            http_response_code(500);
            die("View not found: {$view}");
        }

        require $viewPath;
    }

    /**
     * Redirect to another URL and stop execution.
     */
    protected function redirect(string $path): void
    {
        header('Location: ' . BASE_URL . '/' . ltrim($path, '/'));
        exit;
    }

    /**
     * Send a JSON response (used for AJAX endpoints like live search, cart updates).
     */
    protected function json(array $data, int $statusCode = 200): void
    {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode($data);
        exit;
    }
}
