<?php

class Category extends Model
{
    public function getAllActive(): array
    {
        $stmt = $this->db->query(
            "SELECT * FROM categories WHERE status = 'active' ORDER BY sort_order ASC, name ASC"
        );
        return $stmt->fetchAll();
    }

    public function getById(int $id): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM categories WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        return $stmt->fetch();
    }
}
