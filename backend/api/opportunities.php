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
    if ($method === "OPTIONS") {
        http_response_code(204);
        exit;
    }

    $pdo = getDBConnection();
    $organisation = null;
    if (in_array($method, ["POST", "PUT", "DELETE"], true)) {
        $identity = authenticateClerkRequest();
        $organisation = getOrganisationByClerkUserId($pdo, $identity["clerk_user_id"]);
        if ($organisation === null) {
            throw new OrganisationRequiredException("Create an organiser profile before managing opportunities.");
        }
    }

    // One opportunity: opportunities.php?name=Opportunity
    // for basic search by name, we can use the same function as getOpportunityById, 
    // but with a different query
    if ($method === "GET") {
        $filters = [];
        $filterErrors = [];
        $identity = null;
        if (getAuthorizationHeader() !== "") {
            $identity = authenticateClerkRequest();
            $userId = findUserIdByClerkId($pdo, $identity["clerk_user_id"]);
            if ($userId !== null) {
                $filters["user_id"] = $userId;
            }
        }

        if (isset($_GET["search"])) {
            if (!is_string($_GET["search"])) {
                $filterErrors["search"] = "Search must be text";
            } elseif (trim($_GET["search"]) !== "") {
                $filters["search"] = trim($_GET["search"]);
            }
        }

        if (isset($_GET["category"]) && $_GET["category"] !== "") {
            $categoryId = filter_var($_GET["category"], FILTER_VALIDATE_INT);
            if ($categoryId === false || $categoryId < 1) {
                $filterErrors["category"] = "Category must be a valid ID";
            } else {
                $filters["sector_id"] = $categoryId;
            }
        }

        if (isset($_GET["location"])) {
            if (!is_string($_GET["location"])) {
                $filterErrors["location"] = "Location must be text";
            } elseif (trim($_GET["location"]) !== "") {
                $filters["location"] = trim($_GET["location"]);
            }
        }

        if (isset($_GET["date"]) && $_GET["date"] !== "") {
            if (!is_string($_GET["date"])) {
                $filterErrors["date"] = "Date must be in YYYY-MM-DD format";
            } else {
                $date = DateTimeImmutable::createFromFormat("!Y-m-d", $_GET["date"]);
                $dateErrors = DateTimeImmutable::getLastErrors();
                if (
                    $date === false ||
                    ($dateErrors !== false && ($dateErrors["warning_count"] > 0 || $dateErrors["error_count"] > 0)) ||
                    $date->format("Y-m-d") !== $_GET["date"]
                ) {
                    $filterErrors["date"] = "Date must be in YYYY-MM-DD format";
                } else {
                    $filters["date"] = $_GET["date"];
                }
            }
        }

        if (isset($_GET["featured"])) {
            if (!is_string($_GET["featured"]) || !in_array($_GET["featured"], ["true", "false"], true)) {
                $filterErrors["featured"] = "Featured must be true or false";
            } elseif ($_GET["featured"] === "true") {
                $filters["featured"] = true;
            }
        }

        $profileNotFound = false;
        if (isset($_GET["best_matches"])) {
            if (!is_string($_GET["best_matches"]) || !in_array($_GET["best_matches"], ["true", "false"], true)) {
                $filterErrors["best_matches"] = "Best matches must be true or false";
            } elseif ($_GET["best_matches"] === "true") {
                if ($identity === null) {
                    $identity = authenticateClerkRequest();
                }
                $profileId = findProfileIdByClerkId($pdo, $identity["clerk_user_id"]);
                if ($profileId === null) {
                    $profileNotFound = true;
                } else {
                    $filters["profile_id"] = $profileId;
                }
            }
        }

        if (count($filterErrors) > 0) {
            $statusCode = 400;
            $data = ["error" => "Invalid filters", "details" => $filterErrors];
        } elseif ($profileNotFound) {
            $statusCode = 404;
            $data = ["error" => "Profile not found"];
        } else {
            $data = getOpportunitiesByFilters($pdo, $filters);
            if (isset($filters["profile_id"])) {
                foreach ($data as &$opportunity) {
                    $reasons = [];
                    if ((int) $opportunity["interest_match"] === 1) {
                        $reasons[] = "Matches your interest in " . $opportunity["sector_name"];
                    }
                    if (!empty($opportunity["matching_skills"])) {
                        $reasons[] = "Your skills " . $opportunity["matching_skills"] . " are relevant to the " . $opportunity["sector_name"] . " sector";
                    }
                    if ((int) $opportunity["availability_match"] === 1) {
                        $reasons[] = "You are available on " . $opportunity["opportunity_day"];
                    }
                    if ((int) $opportunity["type_match"] === 1) {
                        $reasons[] = "Matches your preferred opportunity type: " . $opportunity["type_name"];
                    }
                    $opportunity["matching_reasons"] = $reasons;
                    unset(
                        $opportunity["interest_match"],
                        $opportunity["matching_skills"],
                        $opportunity["availability_match"],
                        $opportunity["type_match"],
                        $opportunity["opportunity_day"]
                    );
                }
                unset($opportunity);
            }
        }
    // Create an Opportunity: POST opportunities.php
    } elseif ($method === "POST") {
        $input = readJsonBody();

        if ($input === null) {
            $statusCode = 400;
            $data = ["error" => "Request body must be a JSON object"];
        } else {
            $input["organisation"] = $organisation["name"];
            $input["organisation_id"] = (int) $organisation["id"];
            $errors = validateOpportunity($input, $pdo);
            if (count($errors) > 0) {
                $statusCode = 400;
                $data = ["error" => "Validation failed", "details" => $errors];
            } else {
                $pdo->beginTransaction();
                $id = createOpportunity($pdo, $input);
                $pdo->commit();
                $statusCode = 201;
                $data = getOpportunityById($pdo, $id);
            }

        }
    } elseif ($method === "PUT") {
        $id = requestId();

        if ($id === false || $id < 1) {
            $statusCode = 400;
            $data = ["error" => "id must be a whole number"];
        } elseif (
            ($existingOpportunity = getOpportunityById($pdo, $id)) === null ||
            (int) $existingOpportunity["organisation_id"] !== (int) $organisation["id"]
        ) {
            $statusCode = 404;
            $data = ["error" => "Opportunity not found"];
        } else {
            $input = readJsonBody();

            if ($input === null) {
                $statusCode = 400;
                $data = ["error" => "Request body must be a JSON object"];
            } else {
                $input["organisation"] = $organisation["name"];
                $input["organisation_id"] = (int) $organisation["id"];
                $errors = validateOpportunity($input, $pdo, false);
                if (count($errors) > 0) {
                    $statusCode = 400;
                    $data = ["error" => "Validation failed", "details" => $errors];
                } else {
                    $pdo->beginTransaction();
                    updateOpportunity($pdo, $id, $input, (int) $organisation["id"]);
                    $pdo->commit();
                    $statusCode = 200;
                    $data = getOpportunityById($pdo, $id);
                }

            }
        } 
    } elseif ($method === "DELETE") {
        $id = requestId();

        if ($id === false || $id < 1) {
            $statusCode = 400;
            $data = ["error" => "id must be a whole number"];
        } elseif (
            ($existingOpportunity = getOpportunityById($pdo, $id)) === null ||
            (int) $existingOpportunity["organisation_id"] !== (int) $organisation["id"]
        ) {
            $statusCode = 404;
            $data = ["error" => "Opportunity not found"];
        } else {
                if (!deleteOpportunity($pdo, $id, (int) $organisation["id"])) {
                    $statusCode = 409;
                    $data = ["error" => "Opportunities with applications cannot be deleted."];
                } else {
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
} catch (ApplicationNotFoundException $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $statusCode = 404;
    $data = ["error" => $e->getMessage()];
} catch (ApplicationConflictException $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $statusCode = 409;
    $data = ["error" => $e->getMessage(), "code" => $e->errorCode];
} catch (PDOException $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($e->getMessage());
    $statusCode = 500;
    $data = ["error" => "Database error"];
} catch (OrganisationRequiredException $e) {
    $statusCode = 403;
    $data = ["error" => $e->getMessage()];
} catch (ClerkAuthenticationException $e) {
    $statusCode = 401;
    $data = ["error" => "Please sign in to use personalized opportunity matching."];
} catch (ClerkServiceException $e) {
    error_log($e->getMessage());
    $statusCode = 502;
    $data = ["error" => "Could not verify your account with Clerk. Please try again."];
} catch (RuntimeException $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($e->getMessage());
    $statusCode = 500;
    $data = ["error" => "The opportunity service is not configured correctly."];
}



http_response_code($statusCode);
if ($data !== null) {
    if (isset($data["start_datetime"], $data["end_datetime"])) {
        $data = addOpportunityDisplayFields($data);
    } elseif (is_array($data)) {
        foreach ($data as $key => $opportunity) {
            if (is_array($opportunity) && isset($opportunity["start_datetime"], $opportunity["end_datetime"])) {
                $data[$key] = addOpportunityDisplayFields($opportunity);
            }
        }
    }

    echo json_encode($data); 
}