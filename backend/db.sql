-- PostgreSQL schema (simple)
CREATE TABLE IF NOT EXISTS users (
  id serial PRIMARY KEY,
  name text,
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  verified boolean DEFAULT false,
  verification_code text,
  created_at timestamptz DEFAULT now()
);
