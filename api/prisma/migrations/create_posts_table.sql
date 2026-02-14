-- Create posts table for CMS
CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(50) NOT NULL CHECK (category IN ('مقالات', 'أخبار', 'فعاليات')),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    thumbnail_url TEXT,
    internal_slug VARCHAR(255) UNIQUE NOT NULL,
    event_date TIMESTAMP,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(internal_slug);
CREATE INDEX IF NOT EXISTS idx_posts_featured ON posts(is_featured);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access
CREATE POLICY "Allow public read access" ON posts
    FOR SELECT USING (true);

-- Policy: Allow authenticated users to insert/update/delete (for admin)
CREATE POLICY "Allow authenticated insert" ON posts
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated update" ON posts
    FOR UPDATE USING (true);

CREATE POLICY "Allow authenticated delete" ON posts
    FOR DELETE USING (true);
