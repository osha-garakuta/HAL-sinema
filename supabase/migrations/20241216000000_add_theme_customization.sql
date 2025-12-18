-- Enable is_promoted and theme_colors for movies
ALTER TABLE movies 
ADD COLUMN is_promoted BOOLEAN DEFAULT FALSE,
ADD COLUMN theme_colors JSONB DEFAULT NULL;

-- Ensure only one movie is promoted at a time (Optional trigger, but handled in app logic for now)
-- Simple index for faster lookups
CREATE INDEX idx_movies_is_promoted ON movies(is_promoted) WHERE is_promoted = TRUE;
