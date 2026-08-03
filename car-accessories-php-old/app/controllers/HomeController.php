<?php

require_once APP_PATH . '/models/Product.php';
require_once APP_PATH . '/models/Category.php';

class HomeController extends Controller
{
    public function index(): void
    {
        $productModel = new Product();
        $categoryModel = new Category();

        $this->view('home.index', [
            'pageTitle'  => 'Car Accessories — Home',
            'featured'   => $productModel->getFeatured(8),
            'latest'     => $productModel->getLatest(8),
            'categories' => $categoryModel->getAllActive(),
        ]);
    }
}
