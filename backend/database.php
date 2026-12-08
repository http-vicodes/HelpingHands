<?php

require_once __DIR__ . "/vendor/autoload.php";
Dotenv\Dotenv::createImmutable(__DIR__)->safeLoad();

const DB_HOST = "localhost";
const DB_NAME = "helping_hands";
const DB_USER = "root";
const DB_PASS = "zdlamkbozzuald@@24";

// function that enstamblishes connection with the database
function getDBConnection() {
    //The DSN: it says which database server, 
    // which database and which character set.
    $dsn = "mysql:host=" . DB_HOST
    . ";dbname=" . DB_NAME
    . ";charset=utf8mb4";

    //Opens the connection. 
    //If it fails, PDO throws a PDOException
    return new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ]);

}

//Lookup functions to read data from the database

function getOpportunityById($pdo, $id) {
    $statement = $pdo->prepare("SELECT opportunities.id, opportunities.name, opportunities.description, opportunities.organisation, opportunities.start_datetime, opportunities.end_datetime, opportunities.location, opportunities.capacity, opportunities.start_datetime > CURRENT_TIMESTAMP AS is_open, sectors.name AS sector_name, opportunity_types.type AS type_name,
        (SELECT GROUP_CONCAT(DISTINCT skills.name ORDER BY skills.name SEPARATOR ', ')
        FROM opportunity_skills
        JOIN skills ON skills.id = opportunity_skills.skill_id
        WHERE opportunity_skills.opportunity_id = opportunities.id) AS skills,
        (SELECT COUNT(*) FROM applications
        WHERE applications.opportunity_id = opportunities.id
            AND applications.status IN ('pending', 'accepted')) AS current_applicants
        FROM opportunities
        JOIN opportunity_types ON (opportunities.type_id = opportunity_types.id)
        JOIN sectors ON (opportunities.sector_id = sectors.id)
        WHERE opportunities.id = :id
    ");
    $statement->execute(["id" => $id]);
    $opportunity = $statement->fetch();
    return $opportunity === false ? null : $opportunity;
}

function getAllOpportunities($pdo) {
    return getOpportunitiesByFilters($pdo, []);
}

function getOpportunitiesByFilters($pdo, $filters) {
    $hasMatchingProfile = isset($filters["profile_id"]);
    $hasFeatured = !empty($filters["featured"]);
    $hasApplicationUser = isset($filters["user_id"]);
    $select = "SELECT opportunities.id, opportunities.name, opportunities.description, opportunities.organisation, opportunities.start_datetime, opportunities.end_datetime, opportunities.location, opportunities.capacity, opportunities.start_datetime > CURRENT_TIMESTAMP AS is_open, sectors.name AS sector_name, opportunity_types.type AS type_name,
        (SELECT GROUP_CONCAT(DISTINCT skills.name ORDER BY skills.name SEPARATOR ', ')
        FROM opportunity_skills
        JOIN skills ON skills.id = opportunity_skills.skill_id
        WHERE opportunity_skills.opportunity_id = opportunities.id) AS skills,
        (SELECT COUNT(*) FROM applications
        WHERE applications.opportunity_id = opportunities.id
            AND applications.status IN ('pending', 'accepted')) AS current_applicants";

    if ($hasApplicationUser) {
        $select .= ", EXISTS (
            SELECT 1
            FROM applications
            WHERE applications.opportunity_id = opportunities.id
                AND applications.user_id = :application_user_id
        ) AS has_applied";
    }

    if ($hasMatchingProfile) {
        $interestMatch = "EXISTS (
                SELECT 1
                FROM profile_interests
                WHERE profile_interests.profile_id = matching_profile.id
                    AND profile_interests.sector_id = opportunities.sector_id
            )";
        $matchingSkillCount = "(SELECT COUNT(DISTINCT profile_skills.skill_id)
            FROM profile_skills
            JOIN skills ON skills.id = profile_skills.skill_id
            WHERE profile_skills.profile_id = matching_profile.id
                AND skills.sector_id = opportunities.sector_id)";
        $matchingSkillNames = "(SELECT GROUP_CONCAT(DISTINCT skills.name ORDER BY skills.name SEPARATOR ', ')
            FROM profile_skills
            JOIN skills ON skills.id = profile_skills.skill_id
            WHERE profile_skills.profile_id = matching_profile.id
                AND skills.sector_id = opportunities.sector_id)";
        $availabilityMatch = "EXISTS (
                SELECT 1
                FROM profile_availability
                WHERE profile_availability.profile_id = matching_profile.id
                    AND profile_availability.day = DAYNAME(opportunities.start_datetime)
            )";
        $typeMatch = "matching_profile.type_preference_id = opportunities.type_id";

        $select .= ", (
            CASE WHEN $interestMatch THEN 3 ELSE 0 END
            + $matchingSkillCount * 2
            + CASE WHEN $availabilityMatch THEN 1 ELSE 0 END
            + CASE WHEN $typeMatch THEN 1 ELSE 0 END
        ) AS matching_score,
        CASE WHEN $interestMatch THEN 1 ELSE 0 END AS interest_match,
        $matchingSkillNames AS matching_skills,
        CASE WHEN $availabilityMatch THEN 1 ELSE 0 END AS availability_match,
        CASE WHEN $typeMatch THEN 1 ELSE 0 END AS type_match,
        DAYNAME(opportunities.start_datetime) AS opportunity_day";
    } else {
        $select .= ", NULL AS matching_score";
    }

    $sql = $select . "
        FROM opportunities
        JOIN opportunity_types ON (opportunities.type_id = opportunity_types.id)
        JOIN sectors ON (opportunities.sector_id = sectors.id)
    ";
    $conditions = [];
    $parameters = [];

    if ($hasApplicationUser) {
        $parameters["application_user_id"] = $filters["user_id"];
    }

    if ($hasMatchingProfile) {
        $sql .= " CROSS JOIN profiles AS matching_profile";
        $conditions[] = "matching_profile.id = :profile_id";
        $parameters["profile_id"] = $filters["profile_id"];
    }

    if (!empty($filters["search"])) {
        $conditions[] = "(opportunities.name LIKE :name_search OR opportunities.organisation LIKE :organisation_search)";
        $search = "%" . $filters["search"] . "%";
        $parameters["name_search"] = $search;
        $parameters["organisation_search"] = $search;
    }
    if (isset($filters["sector_id"])) {
        $conditions[] = "opportunities.sector_id = :sector_id";
        $parameters["sector_id"] = $filters["sector_id"];
    }
    if (!empty($filters["location"])) {
        $conditions[] = "opportunities.location LIKE :location";
        $parameters["location"] = "%" . $filters["location"] . "%";
    }
    if (!empty($filters["date"])) {
        $conditions[] = "opportunities.start_datetime >= :start_datetime";
        $parameters["start_datetime"] = $filters["date"] . " 00:00:00";
    }
    if ($hasFeatured) {
        $conditions[] = "opportunities.start_datetime > CURRENT_TIMESTAMP";
    }
    if (count($conditions) > 0) {
        $sql .= " WHERE " . implode(" AND ", $conditions);
    }
    $sql .= $hasFeatured
        ? " ORDER BY opportunities.start_datetime ASC LIMIT 3"
        : ($hasMatchingProfile
        ? " ORDER BY matching_score DESC, opportunities.start_datetime ASC"
        : " ORDER BY opportunities.start_datetime");

    $statement = $pdo->prepare($sql);
    $statement->execute($parameters);
    return $statement->fetchAll();
}

function getProfileById($pdo, $id) {
    $statement = $pdo->prepare(
        "SELECT profiles.id, profiles.location, profiles.university, profiles.type_preference_id, profiles.user_id, users.name
        FROM profiles
        JOIN users ON users.id = profiles.user_id
        WHERE profiles.id = :id"
    );
    $statement->execute(["id" => $id]);
    $profile = $statement->fetch();
    return $profile === false ? null : $profile;
}

function getProfileForEdit($pdo, $id) {
    $profile = getProfileById($pdo, $id);
    if ($profile === null) {
        return null;
    }

    $junctionQueries = [
        "interests" => "SELECT sector_id FROM profile_interests WHERE profile_id = :profile_id",
        "skills" => "SELECT skill_id FROM profile_skills WHERE profile_id = :profile_id",
        "availability" => "SELECT day FROM profile_availability WHERE profile_id = :profile_id"
    ];
    foreach ($junctionQueries as $field => $sql) {
        $statement = $pdo->prepare($sql);
        $statement->execute(["profile_id" => $id]);
        $profile[$field] = array_map("strval", $statement->fetchAll(PDO::FETCH_COLUMN));
    }

    return $profile;
}

/**
 * Database function to get all skills for user's skillset options available in the database
 */
function getAllSkills($pdo) {
    $statement = $pdo->query("SELECT id, name FROM skills ORDER BY name");
    return $statement->fetchAll();
}

/**
 * Database function to get all sectors for user's interest option available in the database
 */
function getAllSectors($pdo) {
    $statement = $pdo->query("SELECT id, name FROM sectors ORDER BY name");
    return $statement->fetchAll();
}

function getAllOpportunityTypes($pdo) {
    $statement = $pdo->query("SELECT id, type FROM opportunity_types ORDER BY type");
    return $statement->fetchAll();
}

// function to create, update and  delete data from the database

function findUserIdByClerkId($pdo, $clerkUserId) {
    $statement = $pdo->prepare("SELECT id FROM users WHERE clerk_user_id = :clerk_user_id");
    $statement->execute(["clerk_user_id" => $clerkUserId]);
    $userId = $statement->fetchColumn();

    return $userId === false ? null : (int) $userId;
}

function ensureUserIdByClerkId($pdo, $clerkUserId) {
    $statement = $pdo->prepare(
        "INSERT INTO users (name, clerk_user_id)
        VALUES (NULL, :clerk_user_id)
        ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)"
    );
    $statement->execute(["clerk_user_id" => $clerkUserId]);

    return (int) $pdo->lastInsertId();
}

function findProfileIdByClerkId($pdo, $clerkUserId) {
    $statement = $pdo->prepare(
        "SELECT profiles.id
        FROM profiles
        JOIN users ON users.id = profiles.user_id
        WHERE users.clerk_user_id = :clerk_user_id"
    );
    $statement->execute(["clerk_user_id" => $clerkUserId]);
    $profileId = $statement->fetchColumn();

    return $profileId === false ? null : (int) $profileId;
}

function updateUserName($pdo, $userId, $name) {
    $statement = $pdo->prepare("UPDATE users SET name = :name WHERE id = :id");
    $statement->execute([
        "name" => $name,
        "id" => $userId
    ]);
}

function createProfile($pdo, $profile) {
    $statement = $pdo->prepare(
        "INSERT INTO profiles (location, university, type_preference_id, user_id)
        VALUES (:location, :university, :type_preference_id, :user_id)"
    );
    $statement->execute([
        "location" => $profile["location"], 
        "university" => $profile["university"], 
        "type_preference_id" => $profile["type_preference_id"], 
        "user_id" => $profile["user_id"]
    ]);

    return (int) $pdo->lastInsertId();
}

function updateProfile($pdo, $id, $profile) {
    $existingProfile = getProfileById($pdo, $id);
    if ($existingProfile === null) {
        return false;
    }

    $statement = $pdo->prepare("UPDATE users SET name = :name WHERE id = :user_id");
    $statement->execute([
        "name" => $profile["name"],
        "user_id" => $existingProfile["user_id"]
    ]);

    $statement = $pdo->prepare(
        "UPDATE profiles
        SET location = :location, university = :university, type_preference_id = :type_preference_id
        WHERE id = :id"
    );
    $statement->execute([
        "location" => $profile["location"],
        "university" => $profile["university"] !== "" ? $profile["university"] : null,
        "type_preference_id" => ($profile["type_preference_id"] ?? "") !== ""
            ? $profile["type_preference_id"]
            : null,
        "id" => $id
    ]);

    foreach ([
        "profile_interests",
        "profile_skills",
        "profile_availability"
    ] as $table) {
        $statement = $pdo->prepare("DELETE FROM {$table} WHERE profile_id = :profile_id");
        $statement->execute(["profile_id" => $id]);
    }

    $profileReference = ["id" => $id];
    foreach (array_unique($profile["interests"]) as $sectorId) {
        addProfileInterest($pdo, $profileReference, ["sector_id" => $sectorId]);
    }
    foreach (array_unique($profile["skills"] ?? []) as $skillId) {
        addProfileSkill($pdo, $profileReference, ["skill_id" => $skillId]);
    }
    foreach (array_unique($profile["availability"]) as $day) {
        addProfileAvailability($pdo, $profileReference, $day);
    }

    return true;
}

function deleteProfile($pdo, $id) {
    $profile = getProfileById($pdo, $id);
    if ($profile === null) {
        return false;
    }

    foreach ([
        "profile_interests",
        "profile_skills",
        "profile_availability"
    ] as $table) {
        $statement = $pdo->prepare("DELETE FROM {$table} WHERE profile_id = :profile_id");
        $statement->execute(["profile_id" => $id]);
    }

    $statement = $pdo->prepare("DELETE FROM profiles WHERE id = :id");
    $statement->execute(["id" => $id]);

    return true;
}

function addProfileInterest($pdo, $profile, $interest) {
    $statement = $pdo->prepare(
        "INSERT INTO profile_interests (profile_id, sector_id)
        VALUES (:profile_id, :sector_id)"
    );
    $statement->execute([
        "profile_id" => $profile["id"],
        "sector_id" => $interest["sector_id"]
    ]);
}


function addProfileSkill($pdo, $profile, $skill) {
    $statement = $pdo->prepare(
        "INSERT INTO profile_skills (profile_id, skill_id)
        VALUES (:profile_id, :skill_id)"
    );
    $statement->execute([
        "profile_id" => $profile["id"],
        "skill_id" => $skill["skill_id"]
    ]);
}

function addProfileAvailability($pdo, $profile, $day) {
    $statement = $pdo->prepare(
        "INSERT INTO profile_availability (profile_id, day)
        VALUES (:profile_id, :day)"
    );
    $statement->execute([
        "profile_id" => $profile["id"],
        "day" => $day
    ]);
}

//Opportunity Management

function createOpportunity($pdo, $opportunity) {
    $statement = $pdo->prepare(
        "INSERT INTO opportunities (name, description, organisation, start_datetime, end_datetime, location, capacity, sector_id, type_id)
        VALUES (:name, :description, :organisation, :start_datetime, :end_datetime, :location, :capacity, :sector_id, :type_id)"
    );
    $statement->execute([
        "name" => $opportunity["name"],
        "description" => $opportunity["description"],
        "organisation" => $opportunity["organisation"], 
        "start_datetime" => $opportunity["start_datetime"], 
        "end_datetime" => $opportunity["end_datetime"], 
        "location" => $opportunity["location"], 
        "capacity" => $opportunity["capacity"], 
        "sector_id" => $opportunity["sector_id"], 
        "type_id" => $opportunity["type_id"]
    ]);
    return (int) $pdo->lastInsertId();
}

function updateOpportunity($pdo, $opportunity, $id) {
    $statement = $pdo->prepare(
        "UPDATE opportunities 
        SET name = :name, description = :description, organisation = :organisation, start_datetime = :start_datetime, end_datetime = :end_datetime, location = :location, capacity = :capacity, sector_id = :sector_id, type_id = :type_id
        WHERE id = :id"
    );
    $statement->execute([
        "name" => $opportunity["name"],
        "description" => $opportunity["description"],
        "organisation" => $opportunity["organisation"], 
        "start_datetime" => $opportunity["start_datetime"], 
        "end_datetime" => $opportunity["end_datetime"], 
        "location" => $opportunity["location"], 
        "capacity" => $opportunity["capacity"], 
        "sector_id" => $opportunity["sector_id"], 
        "type_id" => $opportunity["type_id"],
        "id" => $id
    ]);

}

function deleteOpportunity($pdo, $id) {
    $statement = $pdo->prepare("DELETE FROM opportunities WHERE id = :id");
    $statement->execute(["id" => $id]);
}

function getCurrentApplicantCount($pdo, $opportunityId) {
    $statement = $pdo->prepare(
        "SELECT COUNT(*)
        FROM applications
        WHERE opportunity_id = :opportunity_id
            AND status IN ('pending', 'accepted')"
    );
    $statement->execute(["opportunity_id" => $opportunityId]);

    return (int) $statement->fetchColumn();
}

function createOpportunityApplication($pdo, $clerkUserId, $opportunityId) {
    $pdo->beginTransaction();

    try {
        $userId = ensureUserIdByClerkId($pdo, $clerkUserId);
        $statement = $pdo->prepare(
            "SELECT id, capacity, start_datetime > CURRENT_TIMESTAMP AS is_upcoming
            FROM opportunities
            WHERE id = :id
            FOR UPDATE"
        );
        $statement->execute(["id" => $opportunityId]);
        $opportunity = $statement->fetch();

        if ($opportunity === false) {
            throw new ApplicationNotFoundException("Opportunity not found.");
        }
        if (!(bool) $opportunity["is_upcoming"]) {
            throw new ApplicationConflictException(
                "This opportunity is no longer accepting applications.",
                "opportunity_closed",
                ["current_applicants" => getCurrentApplicantCount($pdo, $opportunityId)]
            );
        }

        $currentApplicants = getCurrentApplicantCount($pdo, $opportunityId);
        $statement = $pdo->prepare(
            "SELECT id
            FROM applications
            WHERE opportunity_id = :opportunity_id AND user_id = :user_id"
        );
        $statement->execute([
            "opportunity_id" => $opportunityId,
            "user_id" => $userId
        ]);
        if ($statement->fetchColumn() !== false) {
            throw new ApplicationConflictException(
                "You have already applied for this opportunity.",
                "already_applied",
                ["current_applicants" => $currentApplicants]
            );
        }

        if ($currentApplicants >= (int) $opportunity["capacity"]) {
            throw new ApplicationConflictException(
                "This opportunity is full.",
                "opportunity_full",
                ["current_applicants" => $currentApplicants]
            );
        }

        $statement = $pdo->prepare(
            "INSERT INTO applications (opportunity_id, user_id)
            VALUES (:opportunity_id, :user_id)"
        );
        $statement->execute([
            "opportunity_id" => $opportunityId,
            "user_id" => $userId
        ]);
        $applicationId = (int) $pdo->lastInsertId();
        $currentApplicants++;
        $pdo->commit();

        return [
            "id" => $applicationId,
            "opportunity_id" => (int) $opportunityId,
            "status" => "pending",
            "current_applicants" => $currentApplicants,
            "capacity" => (int) $opportunity["capacity"]
        ];
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $exception;
    }
}
