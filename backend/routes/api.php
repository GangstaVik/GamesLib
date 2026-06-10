<?php

declare(strict_types=1);

/**
 * API Route Aggregator
 * All route files are registered here and loaded by index.php.
 */
return function (Slim\App $app): void {
    // Health-check is defined in index.php directly

    (require __DIR__ . '/auth.php')($app);
    (require __DIR__ . '/games.php')($app);
    (require __DIR__ . '/rawg.php')($app);
    (require __DIR__ . '/stats.php')($app);
};
