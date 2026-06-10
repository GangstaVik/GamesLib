<?php

declare(strict_types=1);

/**
 * Application-wide constants.
 */

// API version prefix
define('API_PREFIX', '/api/v1');

// Pagination defaults
define('DEFAULT_PAGE_SIZE', 12);
define('MAX_PAGE_SIZE', 50);

// Rating constraints
define('MIN_RATING', 0.0);
define('MAX_RATING', 10.0);

// Price constraints
define('MAX_PRICE', 999999.99);

// Username constraints
define('MIN_USERNAME_LENGTH', 3);
define('MAX_USERNAME_LENGTH', 50);

// Password constraints
define('MIN_PASSWORD_LENGTH', 6);
define('MAX_PASSWORD_LENGTH', 128);
