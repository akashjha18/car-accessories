<?php

require_once APP_PATH . '/models/Product.php';

class AdminProductController extends Controller
{
    private Product $productModel;

    public function __construct()
    {
        require_admin_auth(); // blocks access unless an admin is logged in
        $this->productModel = new Product();
    }

    /**
     * List all products with pagination.
     */
    public function index(): void
    {
        $page = max(1, (int) ($_GET['page'] ?? 1));
        $perPage = 20;
        $offset = ($page - 1) * $perPage;

        $products = $this->productModel->getAll($perPage, $offset);
        $total = $this->productModel->countAll();
        $totalPages = (int) ceil($total / $perPage);

        $this->view('admin.products.index', [
            'pageTitle'   => 'Manage Products',
            'products'    => $products,
            'currentPage' => $page,
            'totalPages'  => $totalPages,
        ]);
    }

    /**
     * Show the "add product" form.
     */
    public function create(): void
    {
        $this->view('admin.products.form', [
            'pageTitle'  => 'Add Product',
            'categories' => $this->productModel->getAllCategories(),
            'product'    => null,
            'errors'     => [],
            'old'        => [],
        ]);
    }

    /**
     * Handle "add product" form submission.
     */
    public function store(): void
    {
        if (!csrf_verify($_POST['csrf_token'] ?? '')) {
            http_response_code(419);
            die('Invalid or expired form submission. Please go back and try again.');
        }

        $errors = $this->validate($_POST, null);

        if (!empty($errors)) {
            $this->view('admin.products.form', [
                'pageTitle'  => 'Add Product',
                'categories' => $this->productModel->getAllCategories(),
                'product'    => null,
                'errors'     => $errors,
                'old'        => $_POST,
            ]);
            return;
        }

        $imageFilename = null;
        if (!empty($_FILES['image']['name'])) {
            try {
                $imageFilename = handle_product_image_upload($_FILES['image']);
            } catch (Exception $e) {
                $this->view('admin.products.form', [
                    'pageTitle'  => 'Add Product',
                    'categories' => $this->productModel->getAllCategories(),
                    'product'    => null,
                    'errors'     => ['image' => $e->getMessage()],
                    'old'        => $_POST,
                ]);
                return;
            }
        }

        $slug = slugify($_POST['name']);
        // Ensure slug is unique — append a counter if it already exists
        $baseSlug = $slug;
        $counter = 1;
        while ($this->productModel->slugExists($slug)) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        $this->productModel->create([
            'category_id'       => (int) $_POST['category_id'],
            'brand_id'          => $_POST['brand_id'] !== '' ? (int) $_POST['brand_id'] : null,
            'name'              => trim($_POST['name']),
            'slug'              => $slug,
            'sku'               => trim($_POST['sku']),
            'short_description' => trim($_POST['short_description'] ?? ''),
            'description'       => trim($_POST['description'] ?? ''),
            'price'             => (float) $_POST['price'],
            'discount_price'    => $_POST['discount_price'] !== '' ? (float) $_POST['discount_price'] : null,
            'stock_quantity'    => (int) $_POST['stock_quantity'],
            'image'             => $imageFilename,
            'is_featured'       => isset($_POST['is_featured']) ? 1 : 0,
            'status'            => $_POST['status'] ?? 'active',
        ]);

        $this->redirect('/admin/products');
    }

    /**
     * Show the "edit product" form.
     */
    public function edit(string $id): void
    {
        $product = $this->productModel->getById((int) $id);

        if (!$product) {
            http_response_code(404);
            die('Product not found.');
        }

        $this->view('admin.products.form', [
            'pageTitle'  => 'Edit Product',
            'categories' => $this->productModel->getAllCategories(),
            'product'    => $product,
            'errors'     => [],
            'old'        => [],
        ]);
    }

    /**
     * Handle "edit product" form submission.
     */
    public function update(string $id): void
    {
        $id = (int) $id;

        if (!csrf_verify($_POST['csrf_token'] ?? '')) {
            http_response_code(419);
            die('Invalid or expired form submission. Please go back and try again.');
        }

        $product = $this->productModel->getById($id);
        if (!$product) {
            http_response_code(404);
            die('Product not found.');
        }

        $errors = $this->validate($_POST, $id);

        if (!empty($errors)) {
            $this->view('admin.products.form', [
                'pageTitle'  => 'Edit Product',
                'categories' => $this->productModel->getAllCategories(),
                'product'    => $product,
                'errors'     => $errors,
                'old'        => $_POST,
            ]);
            return;
        }

        $imageFilename = null;
        if (!empty($_FILES['image']['name'])) {
            try {
                $imageFilename = handle_product_image_upload($_FILES['image']);
            } catch (Exception $e) {
                $this->view('admin.products.form', [
                    'pageTitle'  => 'Edit Product',
                    'categories' => $this->productModel->getAllCategories(),
                    'product'    => $product,
                    'errors'     => ['image' => $e->getMessage()],
                    'old'        => $_POST,
                ]);
                return;
            }
        }

        $slug = slugify($_POST['name']);
        $baseSlug = $slug;
        $counter = 1;
        while ($this->productModel->slugExists($slug, $id)) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        $this->productModel->update($id, [
            'category_id'       => (int) $_POST['category_id'],
            'brand_id'          => $_POST['brand_id'] !== '' ? (int) $_POST['brand_id'] : null,
            'name'              => trim($_POST['name']),
            'slug'              => $slug,
            'sku'               => trim($_POST['sku']),
            'short_description' => trim($_POST['short_description'] ?? ''),
            'description'       => trim($_POST['description'] ?? ''),
            'price'             => (float) $_POST['price'],
            'discount_price'    => $_POST['discount_price'] !== '' ? (float) $_POST['discount_price'] : null,
            'stock_quantity'    => (int) $_POST['stock_quantity'],
            'image'             => $imageFilename, // null means "keep existing image" (see Product::update)
            'is_featured'       => isset($_POST['is_featured']) ? 1 : 0,
            'status'            => $_POST['status'] ?? 'active',
        ]);

        // Remove the old image file only after a successful update with a new image
        if ($imageFilename && !empty($product['image'])) {
            $oldPath = UPLOAD_PATH . '/' . $product['image'];
            if (file_exists($oldPath)) {
                unlink($oldPath);
            }
        }

        $this->redirect('/admin/products');
    }

    /**
     * Delete a product.
     */
    public function delete(string $id): void
    {
        if (!csrf_verify($_POST['csrf_token'] ?? '')) {
            http_response_code(419);
            die('Invalid or expired form submission.');
        }

        $id = (int) $id;
        $product = $this->productModel->getById($id);

        if ($product) {
            $this->productModel->delete($id);

            if (!empty($product['image'])) {
                $path = UPLOAD_PATH . '/' . $product['image'];
                if (file_exists($path)) {
                    unlink($path);
                }
            }
        }

        $this->redirect('/admin/products');
    }

    /**
     * Shared validation for create and update.
     */
    private function validate(array $data, ?int $excludeId): array
    {
        $errors = [];

        if (empty(trim($data['name'] ?? ''))) {
            $errors['name'] = 'Product name is required.';
        }

        if (empty(trim($data['sku'] ?? ''))) {
            $errors['sku'] = 'SKU is required.';
        }

        if (empty($data['category_id'])) {
            $errors['category_id'] = 'Please select a category.';
        }

        if (!isset($data['price']) || !is_numeric($data['price']) || (float) $data['price'] < 0) {
            $errors['price'] = 'Enter a valid price.';
        }

        if (isset($data['discount_price']) && $data['discount_price'] !== '' &&
            (!is_numeric($data['discount_price']) || (float) $data['discount_price'] >= (float) $data['price'])) {
            $errors['discount_price'] = 'Discount price must be a number lower than the regular price.';
        }

        if (!isset($data['stock_quantity']) || !ctype_digit((string) $data['stock_quantity'])) {
            $errors['stock_quantity'] = 'Enter a valid stock quantity.';
        }

        return $errors;
    }
}
