<?php
/**
 * Database connection (Singleton pattern).
 * Only ONE PDO instance is created per request, no matter how many
 * models ask for it. Always use prepared statements when querying —
 * never concatenate user input into SQL.
 */

class Database
{
    private static ?PDO $instance = null;

    // ---- EDIT THESE FOR YOUR XAMPP SETUP ----
    private const DB_HOST = '127.0.0.1';
    private const DB_NAME = 'car_accessories_db';
    private const DB_USER = 'root';
    private const DB_PASS = '';        // default XAMPP password is empty
    private const DB_CHARSET = 'utf8mb4';
    // ------------------------------------------

    private function __construct()
    {
        // private constructor — prevents `new Database()` from outside
    }

    public static function getInstance(): PDO
    {
        if (self::$instance === null) {
            $dsn = "mysql:host=" . self::DB_HOST . ";dbname=" . self::DB_NAME . ";charset=" . self::DB_CHARSET;

            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,      // throw exceptions on SQL errors
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,            // return assoc arrays, not objects
                PDO::ATTR_EMULATE_PREPARES   => false,                      // use REAL prepared statements (extra SQLi protection)
            ];

            try {
                self::$instance = new PDO($dsn, self::DB_USER, self::DB_PASS, $options);
            } catch (PDOException $e) {
                // Never leak DB credentials or raw error in production
                if (APP_ENV === 'development') {
                    die('Database connection failed: ' . $e->getMessage());
                }
                die('A system error occurred. Please try again later.');
            }
        }

        return self::$instance;
    }
}
