<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($pageTitle) ?></title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f4f4f4; }
        img.thumb { width: 50px; height: 50px; object-fit: cover; }
        .btn { padding: 5px 10px; text-decoration: none; border-radius: 4px; font-size: 13px; }
        .btn-edit { background: #2563eb; color: #fff; }
        .btn-delete { background: #dc2626; color: #fff; border: none; cursor: pointer; }
        .btn-add { background: #16a34a; color: #fff; padding: 8px 14px; }
        .pagination a { margin-right: 8px; }
    </style>
</head>
<body>
    <h1><?= htmlspecialchars($pageTitle) ?></h1>
    <p>Logged in as <?= htmlspecialchars($_SESSION['admin_name'] ?? '') ?>
        &mdash;
        <form action="<?= BASE_URL ?>/admin/logout" method="POST" style="display:inline">
            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
            <button type="submit" style="border:none;background:none;color:#2563eb;cursor:pointer;text-decoration:underline;padding:0;">Logout</button>
        </form>
    </p>
    <a class="btn btn-add" href="<?= BASE_URL ?>/admin/products/create">+ Add Product</a>

    <table>
        <thead>
            <tr>
                <th>Image</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
        <?php if (empty($products)): ?>
            <tr><td colspan="8">No products yet.</td></tr>
        <?php else: ?>
            <?php foreach ($products as $p): ?>
                <tr>
                    <td>
                        <?php if (!empty($p['image'])): ?>
                            <img class="thumb" src="<?= UPLOAD_URL . '/' . htmlspecialchars($p['image']) ?>" alt="">
                        <?php else: ?>
                            —
                        <?php endif; ?>
                    </td>
                    <td><?= htmlspecialchars($p['name']) ?></td>
                    <td><?= htmlspecialchars($p['sku']) ?></td>
                    <td><?= htmlspecialchars($p['category_name'] ?? '—') ?></td>
                    <td>₹<?= number_format((float) $p['price'], 2) ?></td>
                    <td><?= (int) $p['stock_quantity'] ?></td>
                    <td><?= htmlspecialchars($p['status']) ?></td>
                    <td>
                        <a class="btn btn-edit" href="<?= BASE_URL ?>/admin/products/edit/<?= (int) $p['id'] ?>">Edit</a>
                        <form action="<?= BASE_URL ?>/admin/products/delete/<?= (int) $p['id'] ?>" method="POST" style="display:inline"
                              onsubmit="return confirm('Delete this product? This cannot be undone.');">
                            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                            <button type="submit" class="btn btn-delete">Delete</button>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
        <?php endif; ?>
        </tbody>
    </table>

    <div class="pagination">
        <?php for ($i = 1; $i <= $totalPages; $i++): ?>
            <a href="<?= BASE_URL ?>/admin/products?page=<?= $i ?>"><?= $i === $currentPage ? "<b>$i</b>" : $i ?></a>
        <?php endfor; ?>
    </div>
</body>
</html>
