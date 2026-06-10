<?php

declare(strict_types=1);

use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Message\ResponseInterface as Response;
use Slim\App;
use Slim\Exception\HttpNotFoundException;
use Slim\Exception\HttpMethodNotAllowedException;

/**
 * Error Middleware
 *
 * Catches all exceptions and returns a JSON error response.
 * In dev mode (APP_ENV=dev): includes error message and stack trace.
 * In prod mode: returns generic message, logs details.
 */
return function (App $app): void {
    $errorMiddleware = $app->addErrorMiddleware(
        displayErrorDetails: (APP_ENV === 'dev'),
        logErrors: true,
        logErrorDetails: true,
    );

    $errorMiddleware->setDefaultErrorHandler(function (
        Request $request,
        Throwable $exception,
        bool $displayErrorDetails,
        bool $logErrors,
        bool $logErrorDetails,
    ) use ($app): Response {
        $statusCode = 500;
        $message = 'Internal Server Error';

        if ($exception instanceof HttpNotFoundException) {
            $statusCode = 404;
            $message = 'Not Found';
        } elseif ($exception instanceof HttpMethodNotAllowedException) {
            $statusCode = 405;
            $message = 'Method Not Allowed';
        } elseif ($exception instanceof \App\Exceptions\ValidationException) {
            $statusCode = 422;
            $message = 'Validation Error';
        } elseif ($exception instanceof \App\Exceptions\AuthException) {
            $statusCode = 401;
            $message = $exception->getMessage() ?: 'Unauthorized';
        } elseif ($exception instanceof \App\Exceptions\NotFoundException) {
            $statusCode = 404;
            $message = $exception->getMessage() ?: 'Not Found';
        }

        $payload = [
            'error'   => true,
            'message' => $message,
        ];

        if ($statusCode === 422 && $exception instanceof \App\Exceptions\ValidationException) {
            $payload['errors'] = $exception->getErrors();
        }

        if ($displayErrorDetails) {
            $payload['exception'] = get_class($exception);
            $payload['file']      = $exception->getFile();
            $payload['line']      = $exception->getLine();
            $payload['trace']     = explode("\n", $exception->getTraceAsString());
        }

        if ($logErrors) {
            error_log(sprintf(
                '[GamesLib] %s: %s in %s:%d',
                get_class($exception),
                $exception->getMessage(),
                $exception->getFile(),
                $exception->getLine()
            ));
        }

        $response = $app->getResponseFactory()->createResponse($statusCode);
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE));
        return $response->withHeader('Content-Type', 'application/json');
    });
};
