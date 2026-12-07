<?php
require __DIR__ . "/../database.php";
require __DIR__ . "/../functions.php";
require __DIR__ . "/../auth.php";

header("Content-Type: application/json");
sendCorsHeaders();

$statusCode = 200;
$data = null;
$pdo = null;
$method = $_SERVER["REQUEST_METHOD"] ?? "";

try {
    if ($method === "OPTIONS") {
        http_response_code(204);
        exit;
    }

    if (!in_array($method, ["GET", "POST", "PUT", "DELETE"], true)) {
        http_response_code(405);
        header("Allow: GET, POST, PUT, DELETE, OPTIONS");
        echo json_encode(["error" => "Method not allowed"]);
        exit;
    }

    $identity = authenticateClerkRequest();
    $clerkUserId = $identity["clerk_user_id"];
    $pdo = getDBConnection();

    if ($method === "GET") {
        $profileId = findProfileIdByClerkId($pdo, $clerkUserId);
        if ($profileId === null) {
            $statusCode = 404;
            $data = ["error" => "Profile not found"];
        } else {
            $data = getProfileForEdit($pdo, $profileId);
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
            } else {
                $userId = findUserIdByClerkId($pdo, $clerkUserId);
                $pdo->beginTransaction();
                if ($userId === null) {
                    $userId = createUser(
                        $pdo,
                        ["name" => trim($input["name"])],
                        $clerkUserId
                    );
                }

                $existingProfileId = findProfileIdByClerkId($pdo, $clerkUserId);
                if ($existingProfileId !== null) {
                    $pdo->commit();
                    $data = getProfileForEdit($pdo, $existingProfileId);
                } else {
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
                    $profileId = createProfile($pdo, $profile);
                    $profileReference = ["id" => $profileId];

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
                    $data = getProfileForEdit($pdo, $profileId);
                }
            }
        }
    } elseif ($method === "PUT") {
        $profileId = findProfileIdByClerkId($pdo, $clerkUserId);
        if ($profileId === null) {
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
                    updateProfile($pdo, $profileId, $input);
                    $pdo->commit();
                    $data = getProfileForEdit($pdo, $profileId);
                }
            }
        }
    } elseif ($method === "DELETE") {
        $profileId = findProfileIdByClerkId($pdo, $clerkUserId);
        if ($profileId === null) {
            $statusCode = 404;
            $data = ["error" => "Profile not found"];
        } else {
            $pdo->beginTransaction();
            deleteProfile($pdo, $profileId);
            $pdo->commit();
            $statusCode = 204;
        }
    }
} catch (ClerkAuthenticationException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $statusCode = 401;
    $data = ["error" => "Your session is invalid or has expired. Please sign in again."];
} catch (ClerkServiceException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($exception->getMessage());
    $statusCode = 502;
    $data = ["error" => "Could not verify your account with Clerk. Please try again."];
} catch (PDOException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($exception->getMessage());
    $statusCode = $exception->getCode() === "23000" ? 409 : 500;
    $data = $statusCode === 409
        ? ["error" => "This profile already exists for your Clerk account."]
        : ["error" => "Database error"];
} catch (RuntimeException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($exception->getMessage());
    $statusCode = 500;
    $data = ["error" => "The profile service is not configured correctly."];
}

http_response_code($statusCode);
if ($data !== null) {
    echo json_encode($data);
}
