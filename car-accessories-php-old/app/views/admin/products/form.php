<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title><?= htmlspecialchars($pageTitle) ?></title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; max-width: 600px; }
        label { display: block; margin-top: 12px; font-weight: bold; }
        input, select, textarea { width: 100%; padding: 6px; margin-top: 4px; box-sizing: border-box; }
        .error { color: #dc2626; font-size: 13px; }
        .btn-save { margin-top: 18px; padding: 10px 20px; background: #16a34a; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
        img.current { width: 80px; margin-top: 6px; }
    </style>
</head>
<body>
    <h1><?= htmlspecialchars($pageTitle) ?></h1>

    <form action="<?= BASE_URL ?>/admin/products/<?= $product ? 'update/' . (int) $product['id'] : 'store' ?>"
          method="POST" enctype="multipart/form-data">

        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">

        <label>Product Name</label>
        <input type="text" name="name" value="<?= htmlspecialchars($old['name'] ?? $product['name'] ?? '') ?>" required>
        <?php if (!empty($errors['name'])): ?><div class="error"><?= htmlspecialchars($errors['name']) ?></div><?php endif; ?>

        <label>SKU</label>
        <input type="text" name="sku" value="<?= htmlspecialchars($old['sku'] ?? $product['sku'] ?? '') ?>" required>
        <?php if (!empty($errors['sku'])): ?><div class="error"><?= htmlspecialchars($errors['sku']) ?></div><?php endif; ?>

        <label>Category</label>
        <select name="category_id" required>
            <option value="">-- Select Category --</option>
            <?php foreach ($categories as $cat): ?>
                <?php
                    $selected = (int) ($old['category_id'] ?? $product['category_id'] ?? 0) === (int) $cat['id'];
                ?>
                <option value="<?= (int) $cat['id'] ?>" <?= $selected ? 'selected' : '' ?>>
                    <?= htmlspecialchars($cat['name']) ?>
                </option>
            <?php endforeach; ?>
        </select>
        <?php if (!empty($errors['category_id'])): ?><div class="error"><?= htmlspecialchars($errors['category_id']) ?></div><?php endif; ?>

        <label>Short Description</label>
        <textarea name="short_description" rows="2"><?= htmlspecialchars($old['short_description'] ?? $product['short_description'] ?? '') ?></textarea>

        <label>Full Description</label>
        <textarea name="description" rows="5"><?= htmlspecialchars($old['description'] ?? $product['description'] ?? '') ?></textarea>

        <label>Price (₹)</label>
        <input type="number" step="0.01" name="price" value="<?= htmlspecialchars($old['price'] ?? $product['price'] ?? '') ?>" required>
        <?php if (!empty($errors['price'])): ?><div class="error"><?= htmlspecialchars($errors['price']) ?></div><?php endif; ?>

        <label>Discount Price (₹) — optional</label>
        <input type="number" step="0.01" name="discount_price" value="<?= htmlspecialchars($old['discount_price'] ?? $product['discount_price'] ?? '') ?>">
        <?php if (!empty($errors['discount_price'])): ?><div class="error"><?= htmlspecialchars($errors['discount_price']) ?></div><?php endif; ?>

        <label>Stock Quantity</label>
        <input type="number" name="stock_quantity" value="<?= htmlspecialchars($old['stock_quantity'] ?? $product['stock_quantity'] ?? '0') ?>" required>
        <?php if (!empty($errors['stock_quantity'])): ?><div class="error"><?= htmlspecialchars($errors['stock_quantity']) ?></div><?php endif; ?>

        <label>Product Image <?= $product ? '(leave empty to keep current)' : '' ?></label>
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp">
        <?php if (!empty($errors['image'])): ?><div class="error"><?= htmlspecialchars($errors['image']) ?></div><?php endif; ?>
        <?php if (!empty($product['image'])): ?>
            <br><img class="current" src="<?= UPLOAD_URL . '/' . htmlspecialchars($product['image']) ?>" alt="Current image">
        <?php endif; ?>

        <label>
            <input type="checkbox" name="is_featured" value="1" style="width:auto;display:inline-block"
                <?= (($old['is_featured'] ?? $product['is_featured'] ?? 0)) ? 'checked' : '' ?>>
            Featured Product
        </label>

        <label>Status</label>
        <select name="status">
            <?php $currentStatus = $old['status'] ?? $product['status'] ?? 'active'; ?>
            <option value="active" <?= $currentStatus === 'active' ? 'selected' : '' ?>>Active</option>
            <option value="inactive" <?= $currentStatus === 'inactive' ? 'selected' : '' ?>>Inactive</option>
            <option value="out_of_stock" <?= $currentStatus === 'out_of_stock' ? 'selected' : '' ?>>Out of Stock</option>
        </select>

        <button type="submit" class="btn-save"><?= $product ? 'Update Product' : 'Add Product' ?></button>
    </form>
</body>
</html>
