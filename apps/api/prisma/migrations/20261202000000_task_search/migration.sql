SET lock_timeout = '5s';
SET statement_timeout = '60s';

CREATE EXTENSION IF NOT EXISTS unaccent;

-- `unaccent` is only STABLE; a generated column needs an IMMUTABLE expression.
CREATE FUNCTION immutable_unaccent(text) RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
  AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$;

-- Rewrites the table under a lock; fine while it is small.
ALTER TABLE "tasks" ADD COLUMN "search_text" TEXT
  -- squawk-ignore adding-field-with-default
  GENERATED ALWAYS AS (immutable_unaccent(lower("title" || ' ' || coalesce("description", '')))) STORED;
