CREATE DATABASE IF NOT EXISTS helping_hands;
USE helping_hands;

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

CREATE TABLE profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    location VARCHAR(255) NOT NULL,
    university VARCHAR(255) NULL,
    type_preference_id BIGINT NULL,
    FOREIGN KEY (type_preference_id) REFERENCES opportunity_types(id)
);

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    profile_id BIGINT NOT NULL UNIQUE,
    FOREIGN KEY (profile_id) REFERENCES profiles(id)
);

CREATE TABLE opportunities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    organisation VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    start_datetime DATETIME NOT NULL,
    end_datetime DATETIME NOT NULL,
    capacity INT NOT NULL CHECK (capacity >= 0),
    sector_id BIGINT NOT NULL,
    type_id BIGINT NOT NULL,
    FOREIGN KEY (sector_id) REFERENCES sectors(id),
    FOREIGN KEY (type_id) REFERENCES opportunity_types(id)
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