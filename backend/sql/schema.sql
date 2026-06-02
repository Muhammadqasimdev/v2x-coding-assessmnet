CREATE TABLE IF NOT EXISTS traffic_data (
  id SERIAL PRIMARY KEY,
  country VARCHAR(100) NOT NULL,
  vehicle_type VARCHAR(50) NOT NULL,
  count INTEGER NOT NULL CHECK (count >= 0),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_traffic_data_country ON traffic_data (country);
CREATE INDEX IF NOT EXISTS idx_traffic_data_vehicle_type ON traffic_data (vehicle_type);
CREATE INDEX IF NOT EXISTS idx_traffic_data_recorded_at ON traffic_data (recorded_at);
