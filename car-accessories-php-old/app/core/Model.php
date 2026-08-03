<?php
/**
 * Base Model.
 * Every model (Product, User, Order...) extends this class
 * to get access to the shared PDO connection via $this->db.
 */

abstract class Model
{
    protected PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }
}
