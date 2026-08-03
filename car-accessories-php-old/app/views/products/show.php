<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($pageTitle) ?></title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; color: #222; }
        header { background: #111; color: #fff; padding: 16px 30px; display: flex; justify-content: space-between; }
        header a { color: #fff; text-decoration: none; margin-left: 15px; }
        .detail { display: flex; gap: 30px; padding: 30px; }
        .detail img { width: 350px; height: 350px; object-fit: cover; border-radius: 8px; background: #f4f4f4; }
        .price { font-size: 22px; font-weight: bold; color: #16a34a; margin: 10px 0; }
        .price .strike { text-decoration: line-through; color: #999; font-size: 16px; margin-right: 8px; }
        .stock { color: #16a34a; font-size: 14px; }
        .stock.out { color: #dc2626; }
        .btn-cart { padding: 10px 24px; background: #2563eb; color: #fff; border: none; border-radius: 4px; margin-top: 15px; cursor: pointer; }
        section { padding: 0 30px 30px; }
        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 18px; margin-top: 15px; }
        .card { border: 1px solid #eee; border-radius: 8px; overflow: hidden; text-decoration: none; color: inherit; }
        .card img { width: 100%; height: 150px; object-fit: cover; }
        .card .info { padding: 10px; }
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

    <div class="detail">
        <img src="<?= !empty($product['image']) ? UPLOAD_URL . '/' . htmlspecialchars($product['image']) : 'https://via.placeholder.com/350?text=No+Image' ?>" alt="<?= htmlspecialchars($product['name']) ?>">

        <div>
            <h1><?= htmlspecialchars($product['name']) ?></h1>
            <p>SKU: <?= htmlspecialchars($product['sku']) ?></p>

            <div class="price">
                <?php if (!empty($product['discount_price'])): ?>
                    <span class="strike">₹<?= number_format((float) $product['price'], 2) ?></span>
                    ₹<?= number_format((float) $product['discount_price'], 2) ?>
                <?php else: ?>
                    ₹<?= number_format((float) $product['price'], 2) ?>
                <?php endif; ?>
            </div>

            <p class="stock <?= (int) $product['stock_quantity'] <= 0 ? 'out' : '' ?>">
                <?= (int) $product['stock_quantity'] > 0 ? 'In Stock (' . (int) $product['stock_quantity'] . ' available)' : 'Out of Stock' ?>
            </p>

            <p><?= nl2br(htmlspecialchars($product['short_description'] ?? '')) ?></p>

            <button class="btn-cart" <?= (int) $product['stock_quantity'] <= 0 ? 'disabled' : '' ?>>Add to Cart</button>

            <h3>Description</h3>
            <p><?= nl2br(htmlspecialchars($product['description'] ?? '')) ?></p>
        </div>
    </div>

    <?php if (!empty($related)): ?>
        <section>
            <h2>Related Products</h2>
            <div class="grid">
                <?php foreach ($related as $r): ?>
                    <a class="card" href="<?= BASE_URL ?>/products/<?= htmlspecialchars($r['slug']) ?>">
                        <img src="<?= !empty($r['image']) ? UPLOAD_URL . '/' . htmlspecialchars($r['image']) : 'https://via.placeholder.com/200x150?text=No+Image' ?>" alt="">
                        <div class="info">
                            <div><?= htmlspecialchars($r['name']) ?></div>
                            <div><strong>₹<?= number_format((float) $r['price'], 2) ?></strong></div>
                        </div>
                    </a>
                <?php endforeach; ?>
            </div>
        </section>
    <?php endif; ?>
</body>
</html>
