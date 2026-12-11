<?php
use Firebase\JWT\JWK;
use Firebase\JWT\JWT;

class ClerkAuthenticationException extends RuntimeException {}
class ClerkServiceException extends RuntimeException {}

function requiredClerkSetting($name) {
    $value = $_ENV[$name] ?? $_SERVER[$name] ?? getenv($name);
    if ($value === false || $value === null || trim($value) === "") {
        throw new RuntimeException("Missing required server setting: " . $name);
    }

    return trim($value);
}

function getAuthorizationHeader() {
    $headers = function_exists("getallheaders") ? getallheaders() : [];
    foreach ($headers as $name => $value) {
        if (strcasecmp($name, "Authorization") === 0) {
            return $value;
        }
    }

    return $_SERVER["HTTP_AUTHORIZATION"] ?? "";
}

function authenticateClerkRequest() {
    $authorization = getAuthorizationHeader();
    if (!is_string($authorization) || !preg_match('/^Bearer\s+(\S+)$/i', trim($authorization), $matches)) {
        throw new ClerkAuthenticationException("A valid Clerk session token is required");
    }

    $frontendApiUrl = rtrim(requiredClerkSetting("CLERK_FRONTEND_API_URL"), "/");
    $jwksUrl = $frontendApiUrl . "/.well-known/jwks.json";
    $issuer = $frontendApiUrl;
    $authorizedParties = array_values(array_filter(array_map(
        "trim",
        explode(",", requiredClerkSetting("HELPING_HANDS_ALLOWED_ORIGINS"))
    )));

    if (!function_exists("curl_init") || !extension_loaded("openssl")) {
        throw new RuntimeException("PHP cURL and OpenSSL extensions are required for Clerk authentication");
    }
    if (
        parse_url($jwksUrl, PHP_URL_SCHEME) !== "https" ||
        parse_url($issuer, PHP_URL_SCHEME) !== "https"
    ) {
        throw new RuntimeException("Clerk issuer and JWKS URL must use HTTPS");
    }

    $jwksResponse = clerkHttpRequest($jwksUrl);
    $jwks = json_decode($jwksResponse, true);
    if (!is_array($jwks) || !isset($jwks["keys"]) || !is_array($jwks["keys"])) {
        throw new RuntimeException("Clerk returned an invalid JWKS response");
    }

    try {
        JWT::$leeway = 5;
        $claims = (array) JWT::decode($matches[1], JWK::parseKeySet($jwks));
    } catch (Throwable $exception) {
        throw new ClerkAuthenticationException("The Clerk session token is invalid");
    }

    if (
        !isset($claims["iss"]) ||
        !is_string($claims["iss"]) ||
        !hash_equals($issuer, $claims["iss"])
    ) {
        throw new ClerkAuthenticationException("The Clerk session token issuer is invalid");
    }
    if (!isset($claims["sub"]) || !is_string($claims["sub"]) || $claims["sub"] === "") {
        throw new ClerkAuthenticationException("The Clerk session token has no user identity");
    }
    if (!isset($claims["exp"]) || !is_numeric($claims["exp"])) {
        throw new ClerkAuthenticationException("The Clerk session token has no expiry");
    }
    if (
        isset($claims["azp"]) &&
        (!is_string($claims["azp"]) || !in_array($claims["azp"], $authorizedParties, true))
    ) {
        throw new ClerkAuthenticationException("The Clerk session token origin is not allowed");
    }

    return ["clerk_user_id" => $claims["sub"]];
}

function clerkHttpRequest($url) {
    $handle = curl_init($url);
    if ($handle === false) {
        throw new RuntimeException("Could not initialize the Clerk HTTP request");
    }

    $options = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ["Accept: application/json"],
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ];
    $caBundle = $_ENV["CURL_CA_BUNDLE"] ?? $_SERVER["CURL_CA_BUNDLE"] ?? getenv("CURL_CA_BUNDLE");
    if (is_string($caBundle) && trim($caBundle) !== "") {
        $caBundle = trim($caBundle);
        if (is_file($caBundle) && is_readable($caBundle)) {
            $options[CURLOPT_CAINFO] = $caBundle;
        } else {
            error_log("Ignoring unreadable CURL_CA_BUNDLE: " . $caBundle);
        }
    }
    curl_setopt_array($handle, $options);

    $response = curl_exec($handle);
    $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
    $error = curl_error($handle);

    if ($response === false) {
        error_log("Clerk request failed: " . $error);
        throw new ClerkServiceException("Could not contact Clerk");
    }
    if ($status < 200 || $status >= 300) {
        error_log("Clerk request returned HTTP " . $status);
        throw new ClerkServiceException("Clerk rejected the backend request");
    }

    return $response;
}
