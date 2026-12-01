<?php
require_once __DIR__ . "/vendor/autoload.php";

use Firebase\JWT\JWK;
use Firebase\JWT\JWT;

class ClerkAuthenticationException extends RuntimeException {
    private $statusCode;

    public function __construct($statusCode, $message) {
        parent::__construct($message);
        $this->statusCode = $statusCode;
    }

    public function getStatusCode() {
        return $this->statusCode;
    }
}

function requireClerkUserId() {
    if (!function_exists("openssl_verify")) {
        throw new ClerkAuthenticationException(503, "Server authentication is unavailable");
    }

    $issuer = getenv("CLERK_ISSUER");
    $jwksUrl = getenv("CLERK_JWKS_URL");
    $issuer = is_string($issuer) ? trim($issuer) : $issuer;
    $jwksUrl = is_string($jwksUrl) ? trim($jwksUrl) : $jwksUrl;
    $jwksParts = is_string($jwksUrl) ? parse_url($jwksUrl) : false;
    if (
        !is_string($issuer) || trim($issuer) === "" ||
        !is_string($jwksUrl) || $jwksParts === false ||
        ($jwksParts["scheme"] ?? "") !== "https" ||
        empty($jwksParts["host"])
    ) {
        throw new ClerkAuthenticationException(503, "Clerk authentication is not configured");
    }

    $authorization = $_SERVER["HTTP_AUTHORIZATION"] ?? $_SERVER["REDIRECT_HTTP_AUTHORIZATION"] ?? "";
    if (!is_string($authorization) || !preg_match("/^Bearer\\s+([^\\s]+)$/i", $authorization, $matches)) {
        throw new ClerkAuthenticationException(401, "Sign in is required");
    }
    $token = $matches[1];

    $jwks = getClerkJwks($jwksUrl);
    try {
        $keys = JWK::parseKeySet($jwks, "RS256");
    } catch (UnexpectedValueException | InvalidArgumentException | DomainException | TypeError $exception) {
        error_log("The configured Clerk JWKS could not be parsed.");
        throw new ClerkAuthenticationException(503, "Clerk authentication is unavailable");
    }

    $keyId = getClerkTokenKeyId($token);
    if ($keyId !== null && !array_key_exists($keyId, $keys)) {
        $jwks = getClerkJwks($jwksUrl, true);
        try {
            $keys = JWK::parseKeySet($jwks, "RS256");
        } catch (UnexpectedValueException | InvalidArgumentException | DomainException | TypeError $exception) {
            error_log("The refreshed Clerk JWKS could not be parsed.");
            throw new ClerkAuthenticationException(503, "Clerk authentication is unavailable");
        }
    }

    try {
        $claims = JWT::decode($token, $keys);
    } catch (UnexpectedValueException | InvalidArgumentException | DomainException | TypeError $exception) {
        throw new ClerkAuthenticationException(401, "The Clerk session token is invalid or expired");
    }

    if (
        !isset($claims->iss) || !is_string($claims->iss) || $claims->iss !== $issuer ||
        !isset($claims->sub) || !is_string($claims->sub) || $claims->sub === "" ||
        !isset($claims->exp) || !is_numeric($claims->exp)
    ) {
        throw new ClerkAuthenticationException(401, "The Clerk session token is invalid");
    }

    return $claims->sub;
}

function getClerkTokenKeyId($token) {
    $parts = explode(".", $token);
    if (count($parts) !== 3) {
        return null;
    }

    $headerSegment = strtr($parts[0], "-_", "+/");
    $headerSegment .= str_repeat("=", (4 - strlen($headerSegment) % 4) % 4);
    $headerJson = base64_decode($headerSegment, true);
    if ($headerJson === false) {
        return null;
    }
    $header = json_decode($headerJson, true);

    return is_array($header) && isset($header["kid"]) && is_string($header["kid"])
        ? $header["kid"]
        : null;
}

function getClerkJwks($jwksUrl, $forceRefresh = false) {
    $cachePath = sys_get_temp_dir() . DIRECTORY_SEPARATOR
        . "helpinghands-clerk-jwks-" . hash("sha256", $jwksUrl) . ".json";

    if (!$forceRefresh && is_file($cachePath) && filemtime($cachePath) > time() - 300) {
        $cachedJson = file_get_contents($cachePath);
        $cachedJwks = $cachedJson === false ? null : json_decode($cachedJson, true);
        if (is_array($cachedJwks) && isset($cachedJwks["keys"]) && is_array($cachedJwks["keys"])) {
            return $cachedJwks;
        }
    }

    $context = stream_context_create([
        "http" => ["timeout" => 5, "follow_location" => 0],
        "ssl" => ["verify_peer" => true, "verify_peer_name" => true]
    ]);
    $response = @file_get_contents($jwksUrl, false, $context, 0, 1048577);
    if ($response === false || strlen($response) > 1048576) {
        error_log("Unable to retrieve Clerk JWKS.");
        throw new ClerkAuthenticationException(503, "Clerk authentication is unavailable");
    }

    $jwks = json_decode($response, true);
    if (!is_array($jwks) || !isset($jwks["keys"]) || !is_array($jwks["keys"])) {
        error_log("Clerk returned an invalid JWKS response.");
        throw new ClerkAuthenticationException(503, "Clerk authentication is unavailable");
    }

    if (file_put_contents($cachePath, $response, LOCK_EX) === false) {
        error_log("Unable to cache Clerk JWKS.");
    }

    return $jwks;
}
