-- OctoPark Database Schema

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Kullanicilar (Supabase Auth ile entegre)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('driver', 'operator', 'admin')),
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  preferred_language TEXT DEFAULT 'tr',
  notification_preferences JSONB DEFAULT '{"push": true, "email": true, "sms": false}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Park Alanlari
CREATE TABLE parking_lots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id UUID NOT NULL REFERENCES profiles(id),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('garage', 'open_lot', 'street', 'underground')),
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  total_spots INTEGER NOT NULL,
  available_spots INTEGER NOT NULL DEFAULT 0,
  amenities TEXT[] DEFAULT '{}',
  images TEXT[] DEFAULT '{}',
  operating_hours JSONB,
  is_active BOOLEAN DEFAULT true,
  is_24h BOOLEAN DEFAULT false,
  rating NUMERIC(2,1) DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fiyatlandirma
CREATE TABLE pricing_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lot_id UUID NOT NULL REFERENCES parking_lots(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('hourly', 'daily', 'flat', 'dynamic')),
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT DEFAULT 'TRY',
  min_duration_minutes INTEGER DEFAULT 30,
  max_duration_minutes INTEGER,
  applies_on JSONB,
  is_active BOOLEAN DEFAULT true,
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rezervasyonlar
CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES profiles(id),
  lot_id UUID NOT NULL REFERENCES parking_lots(id),
  spot_number TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled', 'expired')),
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  actual_start TIMESTAMPTZ,
  actual_end TIMESTAMPTZ,
  pricing_rule_id UUID REFERENCES pricing_rules(id),
  estimated_cost NUMERIC(10,2),
  final_cost NUMERIC(10,2),
  vehicle_plate TEXT,
  notes TEXT,
  cancellation_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Odemeler
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id),
  driver_id UUID NOT NULL REFERENCES profiles(id),
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT DEFAULT 'TRY',
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  provider TEXT NOT NULL CHECK (provider IN ('stripe', 'iyzico')),
  provider_payment_id TEXT,
  provider_data JSONB DEFAULT '{}',
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Degerlendirmeler
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID UNIQUE NOT NULL REFERENCES reservations(id),
  driver_id UUID NOT NULL REFERENCES profiles(id),
  lot_id UUID NOT NULL REFERENCES parking_lots(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Araclar
CREATE TABLE vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES profiles(id),
  plate TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  color TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Favoriler
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES profiles(id),
  lot_id UUID NOT NULL REFERENCES parking_lots(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(driver_id, lot_id)
);

-- Bildirimler
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_lots_operator ON parking_lots(operator_id);
CREATE INDEX idx_lots_active ON parking_lots(is_active) WHERE is_active = true;
CREATE INDEX idx_lots_city ON parking_lots(city);
CREATE INDEX idx_reservations_driver ON reservations(driver_id);
CREATE INDEX idx_reservations_lot ON reservations(lot_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_dates ON reservations(scheduled_start, scheduled_end);
CREATE INDEX idx_payments_driver ON payments(driver_id);
CREATE INDEX idx_payments_reservation ON payments(reservation_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_vehicles_driver ON vehicles(driver_id);
CREATE INDEX idx_favorites_driver ON favorites(driver_id);
CREATE INDEX idx_reviews_lot ON reviews(lot_id);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, update own
CREATE POLICY profiles_select ON profiles FOR SELECT USING (true);
CREATE POLICY profiles_update ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY profiles_insert ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Parking lots: everyone can read active, operators manage own
CREATE POLICY lots_select ON parking_lots FOR SELECT USING (is_active = true OR operator_id = auth.uid());
CREATE POLICY lots_insert ON parking_lots FOR INSERT WITH CHECK (operator_id = auth.uid());
CREATE POLICY lots_update ON parking_lots FOR UPDATE USING (operator_id = auth.uid());
CREATE POLICY lots_delete ON parking_lots FOR DELETE USING (operator_id = auth.uid());

-- Pricing rules: everyone can read, operators manage via lot ownership
CREATE POLICY pricing_select ON pricing_rules FOR SELECT USING (true);
CREATE POLICY pricing_insert ON pricing_rules FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM parking_lots WHERE id = lot_id AND operator_id = auth.uid())
);
CREATE POLICY pricing_update ON pricing_rules FOR UPDATE USING (
  EXISTS (SELECT 1 FROM parking_lots WHERE id = lot_id AND operator_id = auth.uid())
);
CREATE POLICY pricing_delete ON pricing_rules FOR DELETE USING (
  EXISTS (SELECT 1 FROM parking_lots WHERE id = lot_id AND operator_id = auth.uid())
);

-- Reservations: drivers see own, operators see for their lots
CREATE POLICY reservations_select ON reservations FOR SELECT USING (
  driver_id = auth.uid() OR
  EXISTS (SELECT 1 FROM parking_lots WHERE id = lot_id AND operator_id = auth.uid())
);
CREATE POLICY reservations_insert ON reservations FOR INSERT WITH CHECK (driver_id = auth.uid());
CREATE POLICY reservations_update ON reservations FOR UPDATE USING (
  driver_id = auth.uid() OR
  EXISTS (SELECT 1 FROM parking_lots WHERE id = lot_id AND operator_id = auth.uid())
);

-- Payments: users see own
CREATE POLICY payments_select ON payments FOR SELECT USING (driver_id = auth.uid());
CREATE POLICY payments_insert ON payments FOR INSERT WITH CHECK (driver_id = auth.uid());

-- Reviews: everyone reads, drivers write own
CREATE POLICY reviews_select ON reviews FOR SELECT USING (true);
CREATE POLICY reviews_insert ON reviews FOR INSERT WITH CHECK (driver_id = auth.uid());

-- Vehicles: users manage own
CREATE POLICY vehicles_select ON vehicles FOR SELECT USING (driver_id = auth.uid());
CREATE POLICY vehicles_insert ON vehicles FOR INSERT WITH CHECK (driver_id = auth.uid());
CREATE POLICY vehicles_update ON vehicles FOR UPDATE USING (driver_id = auth.uid());
CREATE POLICY vehicles_delete ON vehicles FOR DELETE USING (driver_id = auth.uid());

-- Favorites: users manage own
CREATE POLICY favorites_select ON favorites FOR SELECT USING (driver_id = auth.uid());
CREATE POLICY favorites_insert ON favorites FOR INSERT WITH CHECK (driver_id = auth.uid());
CREATE POLICY favorites_delete ON favorites FOR DELETE USING (driver_id = auth.uid());

-- Notifications: users see own
CREATE POLICY notifications_select ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY notifications_update ON notifications FOR UPDATE USING (user_id = auth.uid());

-- Helper functions
CREATE OR REPLACE FUNCTION decrement_available_spots(lot_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE parking_lots
  SET available_spots = GREATEST(available_spots - 1, 0),
      updated_at = NOW()
  WHERE id = lot_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION increment_available_spots(lot_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE parking_lots
  SET available_spots = LEAST(available_spots + 1, total_spots),
      updated_at = NOW()
  WHERE id = lot_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER lots_updated_at BEFORE UPDATE ON parking_lots FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER reservations_updated_at BEFORE UPDATE ON reservations FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, role, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'driver'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE parking_lots;
ALTER PUBLICATION supabase_realtime ADD TABLE reservations;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
