USE helping_hands;

ALTER TABLE users
    ADD COLUMN clerk_user_id VARCHAR(255) NULL,
    ADD UNIQUE KEY users_clerk_user_id_unique (clerk_user_id);
