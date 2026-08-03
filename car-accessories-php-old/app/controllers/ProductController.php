<?php

require_once APP_PATH . '/models/Product.php';
require_once APP_PATH . '/models/Category.php';

class ProductController extends Controller
{
    private Product $productModel;
    private Category $categoryModel;

    public function __construct()
    {
        $this->productModel = new Product();
        $this->categoryModel = new Category();
    }

    /**
     * Shop listing page — /products
     * Supports ?category_id=&search=&sort=&page=
     */
    public function index(): void
    {
        $filters = [
            'category_id' => $_GET['category_id'] ?? null,
            'search'      => trim($_GET['search'] ?? ''),
            'sort'        => $_GET['sort'] ?? 'newest',
        ];

        $page = max(1, (int) ($_GET['page'] ?? 1));
        $perPage = 12;
        $offset = ($page - 1) * $perPage;

        $products = $this->productModel->getActiveFiltered($filters, $perPage, $offset);
        $total = $this->productModel->countActiveFiltered($filters);
        $totalPages = max(1, (int) ceil($total / $perPage));

        $this->view('products.index', [
            'pageTitle'   => 'Shop All Products',
            'products'    => $products,
            'categories'  => $this->categoryModel->getAllActive(),
            'filters'     => $filters,
            'currentPage' => $page,
            'totalPages'  => $totalPages,
        ]);
    }

    /**
     * Product details page — /products/{slug}
     */
    public function show(string $slug): void
    {
        $product = $this->productModel->getBySlug($slug);

        if (!$product) {
            http_response_code(404);
            require APP_PATH . '/views/errors/404.php';
            return;
        }

        $related = $this->productModel->getRelated((int) $product['category_id'], (int) $product['id']);

        $this->view('products.show', [
            'pageTitle' => $product['name'],
            'product'   => $product,
            'related'   => $related,
        ]);
    }
}
