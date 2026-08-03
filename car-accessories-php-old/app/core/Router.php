<?php
/**
 * Simple front-controller Router.
 * Register routes in public/index.php like:
 *   $router->get('/products', 'ProductController@index');
 *   $router->get('/products/{slug}', 'ProductController@show');
 *
 * {param} segments are captured and passed as arguments to the controller method.
 */

class Router
{
    private array $routes = [
        'GET' => [],
        'POST' => [],
    ];

    public function get(string $path, string $handler): void
    {
        $this->routes['GET'][$this->normalize($path)] = $handler;
    }

    public function post(string $path, string $handler): void
    {
        $this->routes['POST'][$this->normalize($path)] = $handler;
    }

    private function normalize(string $path): string
    {
        return '/' . trim($path, '/');
    }

    public function dispatch(string $requestUri, string $requestMethod): void
    {
        $path = $this->normalize(parse_url($requestUri, PHP_URL_PATH));

        // Strip the sub-folder prefix (e.g. /car-accessories/public) if hosted in a subfolder
        $scriptDir = $this->normalize(dirname($_SERVER['SCRIPT_NAME']));
        if ($scriptDir !== '/' && str_starts_with($path, $scriptDir)) {
            $path = $this->normalize(substr($path, strlen($scriptDir)));
        }

        foreach ($this->routes[$requestMethod] ?? [] as $routePath => $handler) {
            $pattern = preg_replace('#\{[a-zA-Z0-9_]+\}#', '([a-zA-Z0-9\-_]+)', $routePath);
            $pattern = '#^' . $pattern . '$#';

            if (preg_match($pattern, $path, $matches)) {
                array_shift($matches); // remove full match, keep only captured params
                $this->callHandler($handler, $matches);
                return;
            }
        }

        // No route matched
        http_response_code(404);
        require APP_PATH . '/views/errors/404.php';
    }

    private function callHandler(string $handler, array $params): void
    {
        [$controllerName, $method] = explode('@', $handler);
        $controllerFile = APP_PATH . '/controllers/' . $controllerName . '.php';

        if (!file_exists($controllerFile)) {
            http_response_code(500);
            die("Controller not found: {$controllerName}");
        }

        require_once $controllerFile;
        $controller = new $controllerName();

        if (!method_exists($controller, $method)) {
            http_response_code(500);
            die("Method not found: {$controllerName}@{$method}");
        }

        call_user_func_array([$controller, $method], $params);
    }
}
