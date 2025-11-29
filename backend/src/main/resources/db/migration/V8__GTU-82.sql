ALTER table t_verification_tokens
DROP COLUMN user_id;

ALTER table t_verification_tokens
ADD COLUMN email VARCHAR(320) NOT NULL;