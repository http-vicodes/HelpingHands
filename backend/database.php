<?php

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

function getAllOpportunities($pdo) {
    $statement = $pdo->query("SELECT id, name, organisation, start_datetime, end_datetime, location, capacity, sectors.name AS sector_name, opportunity_types.name AS type_name
        FROM opportunities
        JOIN opportunity_types ON (opportunities.type_id = opportunity_types.id)
        JOIN sectors ON (opportunities.sector_id = sectors_id)
    ");
    return $statement->fetchAll();
}

// function to create, update and  delete data from the database

function createUser($pdo, $user) {
    $statement = $pdo->prepare(
        "INSERT INTO users (name, email)
        VALUES (:name, :email)"
    );
    $statement->execute([
        "name" => $user["name"],
        "email" => $user["email"]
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
        "INSERT INTO opportunities (name, organisation, start_datetime, end_datetime, location, capacity, sector_id, type_id)
        VALUES (:name, :organisation, :start_datetime, :end_datetime, :location, :capacity, :sector_id, :type_id)"
    );
    $statement->execute([
        "name" => $opportunity["name"], 
        "organisation" => $opportunity["organisation"], 
        "start_datetime" => $opportunity["start_datetime"], 
        "end_datetime" => $opportunity["end_datetime"], 
        "location" => $opportunity["location"], 
        "capacity" => $opportunity["capacity"], 
        "sector_id" => $opportunity["sector_id"], 
        "type_id" => $opportunity["type_id"]
    ]);
}

function updateOpportunity($pdo, $opportunity, $id) {
    $statement = $pdo->prepare(
        "UPDATE opportunities 
        SET name = :name, organisation = :organisation, start_datetime = :start_datetime, end_datetime = :end_datetime, location = :location, capacity = :capacity, sector_id = :sector_id, type_id = :type_id
        WHERE id = :id"
    );
    $statement->execute([
        "name" => $opportunity["name"], 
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