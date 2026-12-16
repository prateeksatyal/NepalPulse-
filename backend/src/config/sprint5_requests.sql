-- Sprint 5 Request Management Tables (Prateek Satyal)

CREATE TABLE IF NOT EXISTS donation_requests (
  id SERIAL PRIMARY KEY,
  requester_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(60) NOT NULL,
  urgency VARCHAR(30) NOT NULL DEFAULT 'Medium' CHECK (urgency IN ('High', 'Medium', 'Normal')),
  location VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'fulfilled', 'closed')),
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS request_items (
  id SERIAL PRIMARY KEY,
  request_id INTEGER NOT NULL REFERENCES donation_requests(id) ON DELETE CASCADE,
  item_name VARCHAR(140) NOT NULL,
  quantity_needed INTEGER NOT NULL CHECK (quantity_needed > 0),
  quantity_reserved INTEGER NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0),
  quantity_fulfilled INTEGER NOT NULL DEFAULT 0 CHECK (quantity_fulfilled >= 0),
  unit VARCHAR(40) NOT NULL DEFAULT 'pieces'
);

CREATE TABLE IF NOT EXISTS request_evidence (
  id SERIAL PRIMARY KEY,
  request_id INTEGER NOT NULL REFERENCES donation_requests(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_donation_requests_status ON donation_requests(status);
CREATE INDEX IF NOT EXISTS idx_donation_requests_category ON donation_requests(category);
CREATE INDEX IF NOT EXISTS idx_donation_requests_location ON donation_requests(location);
