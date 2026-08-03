<?php

class Product extends Model
{
    /**
     * Get all products with optional pagination, joined with category name.
     */
    public function getAll(int $limit = 20, int $offset = 0): array
    {
        $stmt = $this->db->prepare(
            "SELECT p.*, c.name AS category_name
             FROM products p
             LEFT JOIN categories c ON c.id = p.category_id
             ORDER BY p.created_at DESC
             LIMIT :limit OFFSET :offset"
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function countAll(): int
    {
        $stmt = $this->db->query("SELECT COUNT(*) AS total FROM products");
        return (int) $stmt->fetch()['total'];
    }

    public function getById(int $id): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM products WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        return $stmt->fetch();
    }

    public function getBySlug(string $slug): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM products WHERE slug = :slug AND status = 'active' LIMIT 1");
        $stmt->execute([':slug' => $slug]);
        return $stmt->fetch();
    }

    public function slugExists(string $slug, ?int $excludeId = null): bool
    {
        $sql = "SELECT id FROM products WHERE slug = :slug";
        $params = [':slug' => $slug];

        if ($excludeId !== null) {
            $sql .= " AND id != :id";
            $params[':id'] = $excludeId;
        }

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return (bool) $stmt->fetch();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            "INSERT INTO products
                (category_id, brand_id, name, slug, sku, short_description, description,
                 price, discount_price, stock_quantity, image, is_featured, status)
             VALUES
                (:category_id, :brand_id, :name, :slug, :sku, :short_description, :description,
                 :price, :discount_price, :stock_quantity, :image, :is_featured, :status)"
        );

        $stmt->execute([
            ':category_id'       => $data['category_id'],
            ':brand_id'          => $data['brand_id'] ?: null,
            ':name'              => $data['name'],
            ':slug'              => $data['slug'],
            ':sku'               => $data['sku'],
            ':short_description' => $data['short_description'] ?: null,
            ':description'       => $data['description'] ?: null,
            ':price'             => $data['price'],
            ':discount_price'    => $data['discount_price'] ?: null,
            ':stock_quantity'    => $data['stock_quantity'],
            ':image'             => $data['image'] ?? null,
            ':is_featured'       => $data['is_featured'] ?? 0,
            ':status'            => $data['status'] ?? 'active',
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        // Build the SET clause dynamically so we only update the image
        // column when a new one was actually uploaded.
        $fields = [
            'category_id = :category_id',
            'brand_id = :brand_id',
            'name = :name',
            'slug = :slug',
            'sku = :sku',
            'short_description = :short_description',
            'description = :description',
            'price = :price',
            'discount_price = :discount_price',
            'stock_quantity = :stock_quantity',
            'is_featured = :is_featured',
            'status = :status',
        ];

        $params = [
            ':id'                => $id,
            ':category_id'       => $data['category_id'],
            ':brand_id'          => $data['brand_id'] ?: null,
            ':name'              => $data['name'],
            ':slug'              => $data['slug'],
            ':sku'               => $data['sku'],
            ':short_description' => $data['short_description'] ?: null,
            ':description'       => $data['description'] ?: null,
            ':price'             => $data['price'],
            ':discount_price'    => $data['discount_price'] ?: null,
            ':stock_quantity'    => $data['stock_quantity'],
            ':is_featured'       => $data['is_featured'] ?? 0,
            ':status'            => $data['status'] ?? 'active',
        ];

        if (!empty($data['image'])) {
            $fields[] = 'image = :image';
            $params[':image'] = $data['image'];
        }

        $sql = "UPDATE products SET " . implode(', ', $fields) . " WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM products WHERE id = :id");
        return $stmt->execute([':id' => $id]);
    }

    /**
     * Used to populate the category dropdown in the admin product form.
     */
    public function getAllCategories(): array
    {
        $stmt = $this->db->query("SELECT id, name FROM categories WHERE status = 'active' ORDER BY name ASC");
        return $stmt->fetchAll();
    }

    // ================================================================
    // STOREFRONT METHODS (customer-facing — only ever return status='active')
    // ================================================================

    public function getFeatured(int $limit = 8): array
    {
        $stmt = $this->db->prepare(
            "SELECT * FROM products
             WHERE status = 'active' AND is_featured = 1
             ORDER BY created_at DESC
             LIMIT :limit"
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getLatest(int $limit = 8): array
    {
        $stmt = $this->db->prepare(
            "SELECT * FROM products WHERE status = 'active' ORDER BY created_at DESC LIMIT :limit"
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /**
     * Filtered, sorted, paginated shop listing.
     * $filters may contain: category_id, search, sort (price_asc|price_desc|newest)
     */
    public function getActiveFiltered(array $filters, int $limit, int $offset): array
    {
        [$whereSql, $params] = $this->buildFilterClause($filters);

        $orderBy = match ($filters['sort'] ?? '') {
            'price_asc'  => 'price ASC',
            'price_desc' => 'price DESC',
            default      => 'created_at DESC',
        };

        $sql = "SELECT * FROM products WHERE {$whereSql} ORDER BY {$orderBy} LIMIT :limit OFFSET :offset";
        $stmt = $this->db->prepare($sql);

        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    public function countActiveFiltered(array $filters): int
    {
        [$whereSql, $params] = $this->buildFilterClause($filters);
        $stmt = $this->db->prepare("SELECT COUNT(*) AS total FROM products WHERE {$whereSql}");
        $stmt->execute($params);
        return (int) $stmt->fetch()['total'];
    }

    private function buildFilterClause(array $filters): array
    {
        $where = ["status = 'active'"];
        $params = [];

        if (!empty($filters['category_id'])) {
            $where[] = 'category_id = :category_id';
            $params[':category_id'] = (int) $filters['category_id'];
        }

        if (!empty($filters['search'])) {
            $where[] = '(name LIKE :search OR short_description LIKE :search)';
            $params[':search'] = '%' . $filters['search'] . '%';
        }

        return [implode(' AND ', $where), $params];
    }

    public function getRelated(int $categoryId, int $excludeProductId, int $limit = 4): array
    {
        $stmt = $this->db->prepare(
            "SELECT * FROM products
             WHERE category_id = :category_id AND id != :exclude_id AND status = 'active'
             ORDER BY created_at DESC
             LIMIT :limit"
        );
        $stmt->bindValue(':category_id', $categoryId, PDO::PARAM_INT);
        $stmt->bindValue(':exclude_id', $excludeProductId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}
