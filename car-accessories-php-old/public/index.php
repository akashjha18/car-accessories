<?php
/**
 * Front Controller — the single entry point for the entire storefront.
 * Every request (via .htaccess rewrite) lands here first.
 */

// 1. Load global config (must be first — sets APP_ENV, paths, session settings)
require_once __DIR__ . '/../app/config/config.php';

// 2. Start the session (after security ini settings from config.php)
session_start();

// 3. Load core classes (a simple manual require-based "autoload" for now;
//    can be swapped for Composer's PSR-4 autoloader once we run `composer init`)
require_once APP_PATH . '/config/database.php';
require_once APP_PATH . '/core/Model.php';
require_once APP_PATH . '/core/Controller.php';
require_once APP_PATH . '/core/Router.php';
require_once APP_PATH . '/core/helpers.php';

// 4. Register routes
$router = new Router();

$router->get('/', 'HomeController@index');

// --- Admin: Authentication ---
$router->get('/admin/login', 'AdminAuthController@showLogin');
$router->post('/admin/login', 'AdminAuthController@login');
$router->post('/admin/logout', 'AdminAuthController@logout');

// --- Admin: Product Management (protected — see AdminProductController::__construct) ---
$router->get('/admin/products', 'AdminProductController@index');
$router->get('/admin/products/create', 'AdminProductController@create');
$router->post('/admin/products/store', 'AdminProductController@store');
$router->get('/admin/products/edit/{id}', 'AdminProductController@edit');
$router->post('/admin/products/update/{id}', 'AdminProductController@update');
$router->post('/admin/products/delete/{id}', 'AdminProductController@delete');

// --- Storefront: Products ---
$router->get('/products', 'ProductController@index');
$router->get('/products/{slug}', 'ProductController@show');

// 5. Dispatch the request
$router->dispatch($_SERVER['REQUEST_URI'], $_SERVER['REQUEST_METHOD']);
