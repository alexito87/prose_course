CREATE TABLE sections (id TEXT PRIMARY KEY, title TEXT NOT NULL, position INTEGER NOT NULL UNIQUE);
--> statement-breakpoint
CREATE TABLE lessons (id TEXT PRIMARY KEY, section_id TEXT NOT NULL REFERENCES sections(id), title TEXT NOT NULL, position INTEGER NOT NULL, UNIQUE(section_id, position));
--> statement-breakpoint
CREATE TABLE blocks (lesson_id TEXT NOT NULL REFERENCES lessons(id), position INTEGER NOT NULL, label TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('text','video','pdf')), file_url TEXT, PRIMARY KEY(lesson_id, position));
--> statement-breakpoint
CREATE TABLE imports (version TEXT PRIMARY KEY);
