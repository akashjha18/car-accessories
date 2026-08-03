<?php

class Admin extends Model
{
    public function findByEmail(string $email): array|false
    {
        $stmt = $this->db->prepare("SELECT * FROM admins WHERE email = :email AND status = 'active' LIMIT 1");
        $stmt->execute([':email' => $email]);
        return $stmt->fetch();
    }

    public function updateLastLogin(int $id): void
    {
        $stmt = $this->db->prepare("UPDATE admins SET last_login_at = NOW() WHERE id = :id");
        $stmt->execute([':id' => $id]);
    }
}
