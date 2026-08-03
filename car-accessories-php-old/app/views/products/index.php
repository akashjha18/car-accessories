<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($pageTitle) ?></title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; color: #222; }
        header { background: #111; color: #fff; padding: 16px 30px; display: flex; justify-content: space-between; }
        header a { color: #fff; text-decoration: none; margin-left: 15px; }
        .layout { display: flex; gap: 25px; padding: 25px; }
        .sidebar { width: 200px; flex-shrink: 0; }
        .sidebar a { display: block; padding: 6px 0; text-decoration: none; color: #222; }
        .sidebar a.active { font-weight: bold; color: #2563eb; }
        .toolbar { display: flex; justify-content: space-between; margin-bottom: 15px; }
        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 18px; flex: 1; }
        .card { border: 1px solid #eee; border-radius: 8px; overflow: hidden; text-decoration: none; color: inherit; }
        .card img { width: 100%; height: 150px; object-fit: cover; background: #f4f4f4; }
        .card .info { padding: 10px; }
        .card .price { font-weight: bold; color: #16a34a; }
        .pagination { margin-top: 20px; }
        .pagination a { margin-right: 8px; text-decoration: none; }
        .pagination .active { font-weight: bold; }
    </style>
</head>
<body>
    <header>
        <strong>Car Accessories</strong>
        <nav>
            <a href="<?= BASE_URL ?>/">Home</a>
            <a href="<?= BASE_URL ?>/products">Shop</a>
        </nav>
    </header>

    <div class="layout">
        <aside class="sidebar">
            <h3>Categories</h3>
            <a href="<?= BASE_URL ?>/products" class="<?= empty($filters['category_id']) ? 'active' : '' ?>">All Products</a>
            <?php foreach ($categories as $cat): ?>
                <a href="<?= BASE_URL ?>/products?category_id=<?= (int) $cat['id'] ?>"
                   class="<?= (string) ($filters['category_id'] ?? '') === (string) $cat['id'] ? 'active' : '' ?>">
                    <?= htmlspecialchars($cat['name']) ?>
                </a>
            <?php endforeach; ?>
        </aside>

        <main style="flex:1">
            <form method="GET" action="<?= BASE_URL ?>/products" class="toolbar">
                <?php if (!empty($filters['category_id'])): ?>
                    <input type="hidden" name="category_id" value="<?= (int) $filters['category_id'] ?>">
                <?php endif; ?>
                <input type="text" name="search" placeholder="Search products..." value="<?= htmlspecialchars($filters['search'] ?? '') ?>">
                <select name="sort" onchange="this.form.submit()">
                    <option value="newest" <?= $filters['sort'] === 'newest' ? 'selected' : '' ?>>Newest</option>
                    <option value="price_asc" <?= $filters['sort'] === 'price_asc' ? 'selected' : '' ?>>Price: Low to High</option>
                    <option value="price_desc" <?= $filters['sort'] === 'price_desc' ? 'selected' : '' ?>>Price: High to Low</option>
                </select>
                <button type="submit">Apply</button>
            </form>

            <div class="grid">
                <?php if (empty($products)): ?>
                    <p>No products found.</p>
                <?php endif; ?>
                <?php foreach ($products as $p): ?>
                    <a class="card" href="<?= BASE_URL ?>/products/<?= htmlspecialchars($p['slug']) ?>">
                        <img src="<?= !empty($p['image']) ? UPLOAD_URL . '/' . htmlspecialchars($p['image']) : 'https://via.placeholder.com/200x150?text=No+Image' ?>" alt="">
                        <div class="info">
                            <div><?= htmlspecialchars($p['name']) ?></div>
                            <div class="price">₹<?= number_format((float) $p['price'], 2) ?></div>
                        </div>
                    </a>
                <?php endforeach; ?>
            </div>

            <div class="pagination">
                <?php
                    $queryBase = array_filter([
                        'category_id' => $filters['category_id'] ?? null,
                        'search'      => $filters['search'] ?? null,
                        'sort'        => $filters['sort'] ?? null,
                    ]);
                ?>
                <?php for ($i = 1; $i <= $totalPages; $i++): ?>
                    <?php $q = array_merge($queryBase, ['page' => $i]); ?>
                    <a class="<?= $i === $currentPage ? 'active' : '' ?>" href="<?= BASE_URL ?>/products?<?= http_build_query($q) ?>"><?= $i ?></a>
                <?php endfor; ?>
            </div>
        </main>
    </div>
</body>
</html>
