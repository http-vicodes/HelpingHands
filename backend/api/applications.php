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

if (!in_array($method, ["GET", "POST", "PUT"], true)) {
    http_response_code(405);
    header("Allow: GET, POST, PUT, OPTIONS");
    echo json_encode(["error" => "Method not allowed"]);
    exit;
}

try {
    $identity = authenticateClerkRequest();
    $pdo = getDBConnection();
    $organisation = null;
    if ($method !== "POST") {
        $organisation = getOrganisationByClerkUserId($pdo, $identity["clerk_user_id"]);
        if ($organisation === null) {
            throw new OrganisationRequiredException("An organiser profile is required for this action.");
        }
    }

    if ($method === "GET") {
        if (!isset($_GET["opportunity_id"])) {
            $data = [];
        } else {
            $opportunityId = filter_var($_GET["opportunity_id"], FILTER_VALIDATE_INT);
            if ($opportunityId === false || $opportunityId < 1) {
                $statusCode = 400;
                $data = ["error" => "Opportunity ID must be a positive whole number"];
            } else {
                $opportunity = getOpportunityById($pdo, $opportunityId);
                if ($opportunity === null || (int) $opportunity["organisation_id"] !== (int) $organisation["id"]) {
                    throw new ApplicationNotFoundException("Opportunity not found.");
                }
                $data = getOrganiserApplicants($pdo, (int) $organisation["id"], $opportunityId);
            }
        }
    } elseif ($method === "PUT") {
        $applicationId = requestId();
        $input = readJsonBody();
        if ($applicationId === false || $applicationId < 1) {
            $statusCode = 400;
            $data = ["error" => "Application ID must be a whole number"];
        } elseif ($input === null) {
            $statusCode = 400;
            $data = ["error" => "Request body must be a JSON object"];
        } elseif (($input["action"] ?? null) === "confirm_hours") {
            $hours = isset($input["hours"]) && is_numeric($input["hours"])
                ? round((float) $input["hours"], 2)
                : 0;
            if ($hours <= 0 || $hours > 24) {
                $statusCode = 400;
                $data = ["error" => "Hours must be greater than 0 and no more than 24."];
            } else {
                confirmOrganiserApplicationHours(
                    $pdo,
                    (int) $organisation["id"],
                    $applicationId,
                    $hours
                );
                $data = ["success" => true, "message" => "Volunteer hours confirmed."];
            }
        } elseif (in_array($input["status"] ?? null, ["accepted", "rejected"], true)) {
            reviewOrganiserApplication(
                $pdo,
                (int) $organisation["id"],
                $applicationId,
                $input["status"]
            );
            $data = ["success" => true, "status" => $input["status"]];
        } else {
            $statusCode = 400;
            $data = ["error" => "Choose accepted or rejected, or confirm hours."];
        }
    } else {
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
                $data = createOpportunityApplication(
                    $pdo,
                    $identity["clerk_user_id"],
                    (int) $input["opportunity_id"],
                    trim($input["applicant_name"] ?? "")
                );
                $statusCode = 201;
            }
        }
    }
} catch (OrganisationRequiredException $exception) {
    $statusCode = 403;
    $data = ["error" => $exception->getMessage()];
} catch (ApplicationNotFoundException $exception) {
    $statusCode = 404;
    $code = $method === "PUT" ? "application_not_found" : "opportunity_not_found";
    $data = ["error" => $exception->getMessage(), "code" => $code];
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
