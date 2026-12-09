CREATE DATABASE IF NOT EXISTS helping_hands;
USE helping_hands;

DROP TABLE IF EXISTS opportunity_skills;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS profile_availability;
DROP TABLE IF EXISTS profile_skills;
DROP TABLE IF EXISTS profile_interests;
DROP TABLE IF EXISTS opportunities;
DROP TABLE IF EXISTS organisations;
DROP TABLE IF EXISTS profiles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS skills;
DROP TABLE IF EXISTS opportunity_types;
DROP TABLE IF EXISTS sectors;

CREATE TABLE sectors (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE opportunity_types (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sector_id BIGINT NOT NULL,
    FOREIGN KEY (sector_id) REFERENCES sectors(id)
);

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NULL,
    email VARCHAR(255) NULL UNIQUE,
    clerk_user_id VARCHAR(255) NULL UNIQUE
);

CREATE TABLE organisations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_user_id BIGINT NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    location VARCHAR(255) NOT NULL,
    university VARCHAR(255) NULL,
    type_preference_id BIGINT NULL,
    user_id BIGINT NOT NULL UNIQUE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (type_preference_id) REFERENCES opportunity_types(id)
);

CREATE TABLE opportunities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    organisation VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    start_datetime DATETIME NOT NULL,
    end_datetime DATETIME NOT NULL,
    capacity INT NOT NULL CHECK (capacity >= 0),
    organisation_id BIGINT NULL,
    sector_id BIGINT NOT NULL,
    type_id BIGINT NOT NULL,
    FOREIGN KEY (organisation_id) REFERENCES organisations(id) ON DELETE SET NULL,
    FOREIGN KEY (sector_id) REFERENCES sectors(id),
    FOREIGN KEY (type_id) REFERENCES opportunity_types(id)
);

CREATE TABLE applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    opportunity_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    applicant_name VARCHAR(255) NULL,
    status ENUM('pending', 'accepted', 'rejected') NOT NULL DEFAULT 'pending',
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    hours_volunteered DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    hours_confirmed_at DATETIME NULL,
    UNIQUE KEY applications_opportunity_user_unique (opportunity_id, user_id),
    INDEX applications_opportunity_status_index (opportunity_id, status),
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE profile_interests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    sector_id BIGINT NOT NULL,
    UNIQUE (profile_id, sector_id),
    FOREIGN KEY (profile_id) REFERENCES profiles(id),
    FOREIGN KEY (sector_id) REFERENCES sectors(id)
);

CREATE TABLE profile_skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    UNIQUE (profile_id, skill_id),
    FOREIGN KEY (profile_id) REFERENCES profiles(id),
    FOREIGN KEY (skill_id) REFERENCES skills(id)
);

CREATE TABLE profile_availability (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    day ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') NOT NULL,
    UNIQUE (profile_id, day),
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
);

CREATE TABLE opportunity_skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    opportunity_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    UNIQUE (opportunity_id, skill_id),
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id),
    FOREIGN KEY (skill_id) REFERENCES skills(id)
);