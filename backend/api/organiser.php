<?php
require __DIR__ . "/../database.php";
require __DIR__ . "/../functions.php";
require __DIR__ . "/../auth.php";

header("Content-Type: application/json");
sendCorsHeaders();

$method = $_SERVER["REQUEST_METHOD"] ?? "";
if ($method === "OPTIONS") {
    http_response_code(204);
    exit;
}
if (!in_array($method, ["GET", "POST"], true)) {
    http_response_code(405);
    header("Allow: GET, POST, OPTIONS");
    echo json_encode(["error" => "Method not allowed"]);
    exit;
}

$pdo = null;
try {
    $identity = authenticateClerkRequest();
    $pdo = getDBConnection();
    $organisation = getOrganisationByClerkUserId($pdo, $identity["clerk_user_id"]);

    if ($method === "POST") {
        $input = readJsonBody();
        if ($input === null) {
            http_response_code(400);
            echo json_encode(["error" => "Request body must be a JSON object"]);
            exit;
        }

        $errors = validateOrganisation($input);
        if (count($errors) > 0) {
            http_response_code(400);
            echo json_encode(["error" => "Validation failed", "details" => $errors]);
            exit;
        }
        if ($organisation !== null) {
            http_response_code(409);
            echo json_encode([
                "error" => "An organisation is already linked to this account.",
                "code" => "organisation_exists"
            ]);
            exit;
        }

        $pdo->beginTransaction();
        $organisationId = createOrganisation(
            $pdo,
            $identity["clerk_user_id"],
            trim($input["name"]),
            trim($input["description"] ?? "")
        );
        $pdo->commit();
        $organisation = getOrganisationByClerkUserId($pdo, $identity["clerk_user_id"]);
        http_response_code(201);
    }

    $organisationId = $organisation === null ? null : (int) $organisation["id"];
    echo json_encode([
        "organisation" => $organisation === null
            ? null
            : [
                "id" => $organisationId,
                "name" => $organisation["name"],
                "description" => $organisation["description"]
            ],
        "summary" => $organisationId === null
            ? [
                "opportunities_posted" => 0,
                "applications_to_review" => 0,
                "volunteers_booked" => 0,
                "hours_volunteered" => 0
            ]
            : getOrganiserDashboardSummary($pdo, $organisationId),
        "opportunities" => $organisationId === null
            ? []
            : getOrganiserOpportunities($pdo, $organisationId),
        "sectors" => getAllSectors($pdo),
        "opportunity_types" => getAllOpportunityTypes($pdo),
        "skills" => getAllSkills($pdo)
    ]);
} catch (OrganisationRequiredException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(403);
    echo json_encode(["error" => $exception->getMessage()]);
} catch (ClerkAuthenticationException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(401);
    echo json_encode(["error" => "Your session is invalid or has expired. Please sign in again."]);
} catch (ClerkServiceException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($exception->getMessage());
    http_response_code(502);
    echo json_encode(["error" => "Could not verify your account with Clerk. Please try again."]);
} catch (PDOException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($exception->getMessage());
    $isConflict = isset($exception->errorInfo[1]) && (int) $exception->errorInfo[1] === 1062;
    http_response_code($isConflict ? 409 : 500);
    echo json_encode([
        "error" => $isConflict
            ? "An organisation is already linked to this account."
            : "Database error"
    ]);
} catch (RuntimeException $exception) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($exception->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "The organisation service is not configured correctly."]);
}
