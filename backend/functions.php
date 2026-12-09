<?php
// Application logic: rules and calculations. No HTML, and no stored data.

class ApplicationNotFoundException extends RuntimeException {}
class OrganisationRequiredException extends RuntimeException {}
class ApplicationConflictException extends RuntimeException {
    public $errorCode;
    public $details;

    public function __construct($message, $errorCode, $details = []) {
        parent::__construct($message);
        $this->errorCode = $errorCode;
        $this->details = $details;
    }
}

function sendCorsHeaders() {
    $origin = $_SERVER["HTTP_ORIGIN"] ?? "";
    $configuredOrigins = $_ENV["HELPING_HANDS_ALLOWED_ORIGINS"]
        ?? $_SERVER["HELPING_HANDS_ALLOWED_ORIGINS"]
        ?? getenv("HELPING_HANDS_ALLOWED_ORIGINS");
    if (
        ($configuredOrigins === false || trim($configuredOrigins) === "") &&
        PHP_SAPI === "cli-server"
    ) {
        $configuredOrigins = "http://localhost:5173";
    }
    $allowedOrigins = array_filter(array_map(
        "trim",
        explode(",", $configuredOrigins ?: "")
    ));

    if ($origin !== "" && in_array($origin, $allowedOrigins, true)) {
        header("Access-Control-Allow-Origin: " . $origin);
        header("Vary: Origin");
    }

    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");
}

/**
 * reads and validates presence and type of request w/ content sent by client
 * 
 * readJsonBody() reads the JSON that the client sent in the body of a POST or PUT request. It returns the
 * data as a PHP array, or null if the body is not valid JSON.
 */
function readJsonBody() {
    $input = json_decode(file_get_contents("php://input"), true); // Reads the body of the request, the JSON that the client sent.

    return is_array($input) ? $input : null;
}





function validateOrganisation($input) {
    $errors = [];
    $name = isset($input["name"]) && is_string($input["name"]) ? trim($input["name"]) : "";
    $description = $input["description"] ?? "";

    if ($name === "" || mb_strlen($name) > 255) {
        $errors["name"] = "Organisation name is required and must be no more than 255 characters";
    }
    if (!is_string($description) || mb_strlen($description) > 2000) {
        $errors["description"] = "Description must be text no longer than 2000 characters";
    }

    return $errors;
}

function validateOpportunity($input, $pdo, $requireFutureStart = true) {
    $errors = [];
    $name = isset($input["name"]) && is_string($input["name"]) ? trim($input["name"]) : "";

    if ($name === "" || mb_strlen($name) > 100) {
        $errors["name"] = "Name is required and must be less than 100 characters";
    }
    if (
        !isset($input["description"]) ||
        !is_string($input["description"]) ||
        trim($input["description"]) === "" ||
        mb_strlen($input["description"]) > 5000
    ) {
        $errors["description"] = "Description is required and must be no more than 5000 characters";
    }
    if (!isset($input["organisation"]) || !is_string($input["organisation"]) || trim($input["organisation"]) === "") {
        $errors["organisation"] = "Organisation is required";
    }
    $startDateTime = isset($input["start_datetime"]) && is_string($input["start_datetime"])
        ? strtotime($input["start_datetime"])
        : false;
    if ($startDateTime === false) {
        $errors["start_datetime"] = "Start date and time is required and must be a valid date";
    } elseif ($requireFutureStart && $startDateTime <= time()) {
        $errors["start_datetime"] = "Start date and time must be in the future";
    }
    $endDateTime = isset($input["end_datetime"]) && is_string($input["end_datetime"])
        ? strtotime($input["end_datetime"])
        : false;
    if ($endDateTime === false) {
        $errors["end_datetime"] = "End date and time is required and must be a valid date";
    } elseif ($startDateTime !== false && $endDateTime <= $startDateTime) {
        $errors["end_datetime"] = "End date and time must be later than the start";
    }
    if (!isset($input["location"]) || !is_string($input["location"]) || trim($input["location"]) === "") {
        $errors["location"] = "Location is required";
    }
    if (filter_var($input["capacity"] ?? null, FILTER_VALIDATE_INT) === false || (int) $input["capacity"] <= 0) {
        $errors["capacity"] = "Capacity is required and must be a positive number";
    }
    if (filter_var($input["sector_id"] ?? null, FILTER_VALIDATE_INT) === false || (int) $input["sector_id"] < 1) {
        $errors["sector_id"] = "Sector ID is required and must be a number";
    } else {
        $statement = $pdo->prepare("SELECT COUNT(*) FROM sectors WHERE id = :id");
        $statement->execute(["id" => $input["sector_id"]]);
        if ((int) $statement->fetchColumn() === 0) {
            $errors["sector_id"] = "Selected category is unavailable";
        }
    }
    if (filter_var($input["type_id"] ?? null, FILTER_VALIDATE_INT) === false || (int) $input["type_id"] < 1) {
        $errors["type_id"] = "Type ID is required and must be a number";
    } else {
        $statement = $pdo->prepare("SELECT COUNT(*) FROM opportunity_types WHERE id = :id");
        $statement->execute(["id" => $input["type_id"]]);
        if ((int) $statement->fetchColumn() === 0) {
            $errors["type_id"] = "Selected opportunity type is unavailable";
        }
    }

    $skills = $input["skills"] ?? [];
    if (!is_array($skills)) {
        $errors["skills"] = "Skills must be a list";
    } else {
        $statement = $pdo->prepare("SELECT COUNT(*) FROM skills WHERE id = :id");
        foreach (array_unique($skills) as $skillId) {
            if (filter_var($skillId, FILTER_VALIDATE_INT) === false || (int) $skillId < 1) {
                $errors["skills"] = "Selected skills must have valid IDs";
                break;
            }
            $statement->execute(["id" => $skillId]);
            if ((int) $statement->fetchColumn() === 0) {
                $errors["skills"] = "One or more selected skills are unavailable";
                break;
            }
        }
    }

    return $errors;
}

function validateApplication($input) {
    $errors = [];
    $opportunityId = $input["opportunity_id"] ?? null;

    if (filter_var($opportunityId, FILTER_VALIDATE_INT) === false || (int) $opportunityId < 1) {
        $errors["opportunity_id"] = "A valid opportunity ID is required";
    }
    if (
        isset($input["applicant_name"]) &&
        (!is_string($input["applicant_name"]) || mb_strlen(trim($input["applicant_name"])) > 255)
    ) {
        $errors["applicant_name"] = "Applicant name must be text no longer than 255 characters";
    }

    return $errors;
}


function validateUser($input, $pdo) {
    $errors = [];
    $name = isset($input["name"]) && is_string($input["name"]) ? trim($input["name"]) : "";

    if ($name === "" || mb_strlen($name) > 100) {
        $errors["name"] = "Name is required and must be less than 100 characters";
    }
    if (!isset($input["email"]) || !filter_var($input["email"], FILTER_VALIDATE_EMAIL)) {
        $errors["email"] = "A valid email is required";
    }
    return $errors;
}

function validateProfile($input, $pdo) {
    $errors = [];
    $name = isset($input["name"]) && is_string($input["name"]) ? trim($input["name"]) : "";

    if ($name === "" || mb_strlen($name) > 100) {
        $errors["name"] = "Name is required and must be less than 100 characters";
    }
    if (!isset($input["location"]) || !is_string($input["location"]) || trim($input["location"]) === "") {
        $errors["location"] = "Location is required";
    }

    foreach ([
        "interests" => ["table" => "sectors", "required" => true],
        "skills" => ["table" => "skills", "required" => false],
    ] as $field => $rule) {
        $ids = $input[$field] ?? [];
        if (!is_array($ids) || ($rule["required"] && count($ids) === 0)) {
            $errors[$field] = $rule["required"]
                ? "At least one interest is required"
                : "Skills must be a list";
            continue;
        }

        $statement = $pdo->prepare("SELECT COUNT(*) FROM {$rule["table"]} WHERE id = :id");
        foreach ($ids as $id) {
            if (filter_var($id, FILTER_VALIDATE_INT) === false || (int) $id < 1) {
                $errors[$field] = "Selected {$field} must have valid IDs";
                break;
            }
            $statement->execute(["id" => $id]);
            if ((int) $statement->fetchColumn() === 0) {
                $errors[$field] = "One or more selected {$field} are unavailable";
                break;
            }
        }
    }

    $availability = $input["availability"] ?? null;
    $validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    if (!is_array($availability) || count($availability) === 0) {
        $errors["availability"] = "At least one availability day is required";
    } elseif (count(array_diff($availability, $validDays)) > 0) {
        $errors["availability"] = "Availability contains an invalid day";
    }

    $typePreferenceId = $input["type_preference_id"] ?? null;
    if ($typePreferenceId !== null && $typePreferenceId !== "") {
        if (filter_var($typePreferenceId, FILTER_VALIDATE_INT) === false || (int) $typePreferenceId < 1) {
            $errors["type_preference_id"] = "Select a valid volunteering type";
        } else {
            $statement = $pdo->prepare("SELECT COUNT(*) FROM opportunity_types WHERE id = :id");
            $statement->execute(["id" => $typePreferenceId]);
            if ((int) $statement->fetchColumn() === 0) {
                $errors["type_preference_id"] = "Selected volunteering type is unavailable";
            }
        }
    }

    return $errors;
}

function requestId() {
/**
 * Reads and validates id sent by client through URL
 * 
 * requestId() reads the id from the address, as in tasks.php?id=3. 
 * It returns the id as a whole number, or false if the id is missing or is not a whole number. 
 * PUT and DELETE use it, so each endpoint does not repeat the check.
 */
    if (!isset($_GET["id"])) {
        return false; //variable is empty
    }

    return filter_var($_GET["id"], FILTER_VALIDATE_INT);
}

function requestName() {
    if (!isset($_GET["name"])) {
        return false; //variable is empty
    }

    return trim($_GET["name"]);
}

function requestEmail() {
    if (!isset($_GET["email"])) {
        return false; //variable is empty
    }

    return trim($_GET["email"]);
}

function requestLocation() {
    if (!isset($_GET["location"])) {
        return false; //variable is empty
    }

    return trim($_GET["location"]);
}

function requestCategory() {
    if (!isset($_GET["category"])) {
        return false; //variable is empty
    }

    return trim($_GET["category"]);
}

function requestDate() {
    if (!isset($_GET["date"])) {
        return false; //variable is empty
    }

    return trim($_GET["date"]);
}

function parseOpportunityDateTime($datetime) {
    try {
        return new DateTimeImmutable($datetime);
    } catch (Exception $exception) {
        return null;
    }
}

function formatOpportunityDateTime($startDatetime, $endDatetime) {
    $start = parseOpportunityDateTime($startDatetime);
    $end = parseOpportunityDateTime($endDatetime);

    if ($start === null || $end === null) {
        return "Date and time unavailable";
    }

    $startText = $start->format("D jS M Y H:i");
    $endText = $start->format("Y-m-d") === $end->format("Y-m-d")
        ? $end->format("H:i")
        : $end->format("D jS M Y H:i");

    return "$startText - $endText";
}

function formatDuration($startDatetime, $endDatetime) {
    $start = parseOpportunityDateTime($startDatetime);
    $end = parseOpportunityDateTime($endDatetime);

    if ($start === null || $end === null) {
        return "Duration unavailable";
    }

    $totalMinutes = (int) round(($end->getTimestamp() - $start->getTimestamp()) / 60);
    if ($totalMinutes < 0) {
        return "Duration unavailable";
    }

    $hours = intdiv($totalMinutes, 60);
    $minutes = $totalMinutes % 60;
    $parts = [];

    if ($hours > 0) {
        $parts[] = $hours . ($hours === 1 ? " hr" : " hrs");
    }
    if ($minutes > 0) {
        $parts[] = $minutes . " min";
    }

    return count($parts) > 0 ? implode(" ", $parts) : "Less than a minute";
}

function addOpportunityDisplayFields($opportunity) {
    $opportunity["formatted_date_time"] = formatOpportunityDateTime(
        $opportunity["start_datetime"],
        $opportunity["end_datetime"]
    );
    $opportunity["duration"] = formatDuration(
        $opportunity["start_datetime"],
        $opportunity["end_datetime"]
    );

    return $opportunity;
}