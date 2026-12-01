<?php
require __DIR__ . "/../database.php";
require __DIR__ . "/../functions.php";
require __DIR__ . "/../auth.php";

header("Content-Type: application/json");
sendCorsHeaders();

$statusCode = 200;
$data = null;

try {
    $method = $_SERVER["REQUEST_METHOD"];
    $clerkUserId = $method === "OPTIONS" ? null : requireClerkUserId();
    $pdo = getDBConnection();
   
    if ($method === "GET") {
        if (isset($_GET["id"])) {
            $id = requestId();
            if ($id === false || $id < 1) {
                $statusCode = 400;
                $data = ["error" => "id must be a positive whole number"];
            }
        } else {
            $id = getProfileIdByClerkUserId($pdo, $clerkUserId);
        }

        if ($data === null && $statusCode === 200) {
            if ($id === null || !profileBelongsToClerkUser($pdo, $id, $clerkUserId)) {
                $statusCode = 404;
                $data = ["error" => "Profile not found"];
            } else {
                $data = getProfileForEdit($pdo, $id);
            }
        }
    } elseif ($method === "POST") {
        $input = readJsonBody();

        if ($input === null) {
            $statusCode = 400;
            $data = ["error" => "Request body must be a JSON object"];
        } else {
            $errors = validateProfile($input, $pdo);
            if (count($errors) > 0) {
                $statusCode = 400;
                $data = ["error" => "Validation failed", "details" => $errors];
            } elseif (getProfileIdByClerkUserId($pdo, $clerkUserId) !== null) {
                $statusCode = 409;
                $data = ["error" => "Your account already has a profile"];
            } else {
                $pdo->beginTransaction();
                $userId = createUser($pdo, $input, $clerkUserId);
                $profile = [
                    "location" => trim($input["location"]),
                    "university" => isset($input["university"]) && trim($input["university"]) !== ""
                        ? trim($input["university"])
                        : null,
                    "type_preference_id" => ($input["type_preference_id"] ?? "") !== ""
                        ? $input["type_preference_id"]
                        : null,
                    "user_id" => $userId
                ];
                $id = createProfile($pdo, $profile);
                $profileReference = ["id" => $id];

                foreach (array_unique($input["interests"]) as $sectorId) {
                    addProfileInterest($pdo, $profileReference, ["sector_id" => $sectorId]);
                }
                foreach (array_unique($input["skills"] ?? []) as $skillId) {
                    addProfileSkill($pdo, $profileReference, ["skill_id" => $skillId]);
                }
                foreach (array_unique($input["availability"]) as $day) {
                    addProfileAvailability($pdo, $profileReference, $day);
                }

                $pdo->commit();
                $statusCode = 201;
                $data = getProfileById($pdo, $id);
            }

        }
    } elseif ($method === "PUT") {
        $id = isset($_GET["id"])
            ? requestId()
            : getProfileIdByClerkUserId($pdo, $clerkUserId);

        if ($id === false) {
            $statusCode = 400;
            $data = ["error" => "id must be a whole number"];
        } elseif ($id === null || $id < 1 || !profileBelongsToClerkUser($pdo, $id, $clerkUserId)) {
            $statusCode = 404;
            $data = ["error" => "Profile not found"];
        } else {
            $input = readJsonBody();

            if ($input === null) {
                $statusCode = 400;
                $data = ["error" => "Request body must be a JSON object"];
            } else {
                $errors = validateProfile($input, $pdo);
                if (count($errors) > 0) {
                    $statusCode = 400;
                    $data = ["error" => "Validation failed", "details" => $errors];
                } else {
                    $pdo->beginTransaction();
                    updateProfile($pdo, $id, $input);
                    $pdo->commit();
                    $statusCode = 200;
                    $data = getProfileForEdit($pdo, $id);
                }

            }
        }
    } elseif ($method === "DELETE") {
        $id = isset($_GET["id"])
            ? requestId()
            : getProfileIdByClerkUserId($pdo, $clerkUserId);
        if ($id === false) {
            $statusCode = 400;
            $data = ["error" => "id must be a positive whole number"];
        } elseif ($id === null || $id < 1 || !profileBelongsToClerkUser($pdo, $id, $clerkUserId)) {
            $statusCode = 404;
            $data = ["error" => "Profile not found"];
        } else {
            $pdo->beginTransaction();
            if (!deleteProfile($pdo, $id)) {
                $pdo->rollBack();
                $statusCode = 404;
                $data = ["error" => "Profile not found"];
            } else {
                $pdo->commit();
                $statusCode = 204;
                $data = null;
            }
        }
    // Preflight: before it sends POST, PUT or DELETE, the browser asks permission
    } elseif ($method === "OPTIONS") {
        $statusCode = 204;
    } else {
        $statusCode = 405;
        header("Allow: GET, POST, PUT, DELETE");
        $data = [ "error" => "Method not allowed"];
    }
} catch (ClerkAuthenticationException $e) {
    $statusCode = $e->getStatusCode();
    $data = ["error" => $e->getMessage()];
} catch (PDOException $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($e->getMessage());
    if ($e->getCode() === "23000") {
        $statusCode = 409;
        $data = ["error" => "A profile for this account or a user with that email already exists"];
    } else {
        $statusCode = 500;
        $data = ["error" => "Database error"];
    }
}



http_response_code($statusCode);
if ($data !== null) {
    echo json_encode($data); 
}