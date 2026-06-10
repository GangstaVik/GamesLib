<?php
/**
 * GamesLib Migration Runner
 *
 * Usage: php migrations/migrate.php [--check]
 *   --check: Dry-run mode, only reports what would be applied
 */

$dryRun = in_array('--check', $argv ?? []);

// Database connection defaults
$host   = getenv('DB_HOST') ?: 'localhost';
$dbname = getenv('DB_NAME') ?: 'gameslib';
$user   = getenv('DB_USER') ?: 'root';
$pass   = getenv('DB_PASS') ?: '';

try {
    // Connect without database to create it if needed
    $pdo = new PDO("mysql:host=$host;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);

    // Create database if not exists
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbname` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `$dbname`");

    // Create migration tracking table
    $pdo->exec("CREATE TABLE IF NOT EXISTS _migrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        migration VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    // Get already applied migrations
    $applied = $pdo->query("SELECT migration FROM _migrations ORDER BY migration")
                   ->fetchAll(PDO::FETCH_COLUMN);
    $appliedSet = array_flip($applied);

    // Find all .sql migration files
    $migrationDir = __DIR__;
    $files = glob($migrationDir . '/*.sql');
    sort($files); // Apply in alphabetical order

    $countApplied = 0;
    $countSkipped = 0;

    foreach ($files as $file) {
        $filename = basename($file);

        if (isset($appliedSet[$filename])) {
            echo "Skipped: $filename (already applied)\n";
            $countSkipped++;
            continue;
        }

        $sql = file_get_contents($file);

        if ($dryRun) {
            echo "[DRY-RUN] Would apply: $filename\n";
            $countApplied++;
            continue;
        }

        try {
            // Execute the migration SQL (DDL auto-commits, so no transaction wrapping)
            $pdo->exec($sql);
            
            // Record the migration
            $stmt = $pdo->prepare("INSERT INTO _migrations (migration) VALUES (?)");
            $stmt->execute([$filename]);
            
            echo "Applied: $filename\n";
            $countApplied++;
        } catch (Exception $e) {
            throw new Exception("Failed to apply $filename: " . $e->getMessage());
        }
    }

    $total = $countApplied + $countSkipped;
    echo "\nSummary: $countApplied applied, $countSkipped skipped, $total total\n";

} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
