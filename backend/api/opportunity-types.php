<?php
require __DIR__ . "/../database.php";
require __DIR__ . "/../functions.php";

header("Content-Type: application/json");
sendCorsHeaders();

$statusCode = 200;
$data = null;

try {
    $method = $_SERVER["REQUEST_METHOD"];
    if ($method === "GET") {
        $pdo = getDBConnection();
        $data = getAllOpportunityTypes($pdo);
    } elseif ($method === "OPTIONS") {
        $statusCode = 204;
    } else {
        $statusCode = 405;
        header("Allow: GET, OPTIONS");
        $data = ["error" => "Method not allowed"];
    }
} catch (PDOException $e) {
    error_log($e->getMessage());
    $statusCode = 500;
    $data = ["error" => "Database error"];
}

http_response_code($statusCode);
if ($data !== null) {
    echo json_encode($data);
}
