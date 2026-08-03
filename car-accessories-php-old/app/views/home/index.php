<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($pageTitle) ?></title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; color: #222; }
        header { background: #111; color: #fff; padding: 16px 30px; display: flex; justify-content: space-between; align-items: center; }
        header a { color: #fff; text-decoration: none; margin-left: 15px; }
        section { padding: 30px; }
        h2 { border-bottom: 2px solid #eee; padding-bottom: 8px; }
        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 18px; margin-top: 15px; }
        .card { border: 1px solid #eee; border-radius: 8px; overflow: hidden; text-decoration: none; color: inherit; transition: box-shadow .2s; }
        .card:hover { box-shadow: 0 4px 14px rgba(0,0,0,0.1); }
        .card img { width: 100%; height: 150px; object-fit: cover; background: #f4f4f4; }
        .card .info { padding: 10px; }
        .card .price { font-weight: bold; color: #16a34a; }
        .cat-pill { display: inline-block; background: #f4f4f4; padding: 8px 16px; border-radius: 20px; margin: 4px; text-decoration: none; color: #222; }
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

    <section>
        <h2>Shop by Category</h2>
        <div>
            <?php foreach ($categories as $cat): ?>
                <a class="cat-pill" href="<?= BASE_URL ?>/products?category_id=<?= (int) $cat['id'] ?>">
                    <?= htmlspecialchars($cat['name']) ?>
                </a>
            <?php endforeach; ?>
            <?php if (empty($categories)): ?>
                <p>No categories yet.</p>
            <?php endif; ?>
        </div>
    </section>

    <section>
        <h2>Featured Products</h2>
        <div class="grid">
            <?php if (empty($featured)): ?>
                <p>No featured products yet.</p>
            <?php endif; ?>
            <?php foreach ($featured as $p): ?>
                <a class="card" href="<?= BASE_URL ?>/products/<?= htmlspecialchars($p['slug']) ?>">
                    <img src="<?= !empty($p['image']) ? UPLOAD_URL . '/' . htmlspecialchars($p['image']) : 'https://via.placeholder.com/200x150?text=No+Image' ?>" alt="">
                    <div class="info">
                        <div><?= htmlspecialchars($p['name']) ?></div>
                        <div class="price">₹<?= number_format((float) $p['price'], 2) ?></div>
                    </div>
                </a>
            <?php endforeach; ?>
        </div>
    </section>

    <section>
        <h2>Latest Products</h2>
        <div class="grid">
            <?php if (empty($latest)): ?>
                <p>No products yet.</p>
            <?php endif; ?>
            <?php foreach ($latest as $p): ?>
                <a class="card" href="<?= BASE_URL ?>/products/<?= htmlspecialchars($p['slug']) ?>">
                    <img src="<?= !empty($p['image']) ? UPLOAD_URL . '/' . htmlspecialchars($p['image']) : 'https://via.placeholder.com/200x150?text=No+Image' ?>" alt="">
                    <div class="info">
                        <div><?= htmlspecialchars($p['name']) ?></div>
                        <div class="price">₹<?= number_format((float) $p['price'], 2) ?></div>
                    </div>
                </a>
            <?php endforeach; ?>
        </div>
    </section>
</body>
</html>
