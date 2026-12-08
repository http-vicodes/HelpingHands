<?php
require __DIR__ . "/../database.php";
require __DIR__ . "/../functions.php";
require __DIR__ . "/../auth.php";

header("Content-Type: application/json");
sendCorsHeaders();

$statusCode = 200;
$data = null;
$method = $_SERVER["REQUEST_METHOD"] ?? "";

if ($method === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($method !== "POST") {
    http_response_code(405);
    header("Allow: POST, OPTIONS");
    echo json_encode(["error" => "Method not allowed"]);
    exit;
}

try {
    $identity = authenticateClerkRequest();
    $input = readJsonBody();

    if ($input === null) {
        $statusCode = 400;
        $data = ["error" => "Request body must be a JSON object"];
    } else {
        $errors = validateApplication($input);
        if (count($errors) > 0) {
            $statusCode = 400;
            $data = ["error" => "Validation failed", "details" => $errors];
        } else {
            $pdo = getDBConnection();
            $data = createOpportunityApplication(
                $pdo,
                $identity["clerk_user_id"],
                (int) $input["opportunity_id"]
            );
            $statusCode = 201;
        }
    }
} catch (ApplicationNotFoundException $exception) {
    $statusCode = 404;
    $data = ["error" => $exception->getMessage(), "code" => "opportunity_not_found"];
} catch (ApplicationConflictException $exception) {
    $statusCode = 409;
    $data = [
        "error" => $exception->getMessage(),
        "code" => $exception->errorCode,
        "details" => $exception->details
    ];
} catch (ClerkAuthenticationException $exception) {
    $statusCode = 401;
    $data = ["error" => "Your session is invalid or has expired. Please sign in again."];
} catch (ClerkServiceException $exception) {
    error_log($exception->getMessage());
    $statusCode = 502;
    $data = ["error" => "Could not verify your account with Clerk. Please try again."];
} catch (PDOException $exception) {
    error_log($exception->getMessage());
    if (isset($exception->errorInfo[1]) && (int) $exception->errorInfo[1] === 1062) {
        $statusCode = 409;
        $data = [
            "error" => "You have already applied for this opportunity.",
            "code" => "already_applied"
        ];
    } else {
        $statusCode = 500;
        $data = ["error" => "Database error"];
    }
} catch (RuntimeException $exception) {
    error_log($exception->getMessage());
    $statusCode = 500;
    $data = ["error" => "The application service is not configured correctly."];
}

http_response_code($statusCode);
if ($data !== null) {
    echo json_encode($data);
}
