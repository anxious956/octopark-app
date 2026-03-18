-- OctoPark Seed Data
-- Istanbul bolgesi icin gercekci park alanlari

-- Not: Bu seed data dogrudan calistirilmak yerine
-- Supabase dashboard veya local dev icin kullanilir.
-- profiles tablosu auth.users'a bagli oldugu icin
-- seed icinde parking_lots direkt olarak eklenir (operator_id mock).

-- Ornek park alanlari (operator_id gercek kullanici ile degistirilmeli)
INSERT INTO parking_lots (id, operator_id, name, slug, description, type, address, city, district, latitude, longitude, total_spots, available_spots, amenities, is_active, is_24h, rating, review_count)
VALUES
  -- Kadikoy
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '00000000-0000-0000-0000-000000000001', 'Kadikoy Merkez Otopark', 'kadikoy-merkez-otopark', 'Kadikoy rihtima 2 dakika yurume mesafesinde, 7/24 guvenlikli kapali otopark.', 'garage', 'Caferaga Mah. Moda Cad. No:12', 'Istanbul', 'Kadikoy', 40.9907, 29.0240, 150, 42, ARRAY['covered', 'security', 'disabled_access', 'ev_charging'], true, true, 4.5, 328),

  -- Besiktas
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', '00000000-0000-0000-0000-000000000001', 'Besiktas Meydan Otopark', 'besiktas-meydan-otopark', 'Besiktas meydanina yurume mesafesinde, kapali garaj. Valet hizmeti mevcuttur.', 'underground', 'Sinanpasa Mah. Barbaros Blv. No:45', 'Istanbul', 'Besiktas', 41.0430, 29.0050, 200, 73, ARRAY['covered', 'security', 'valet', 'disabled_access'], true, true, 4.2, 215),

  -- Taksim
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', '00000000-0000-0000-0000-000000000001', 'Taksim Park Plus', 'taksim-park-plus', 'Taksim Meydani ve Istiklal Caddesi''ne 3 dakika. EV sarj istasyonlari mevcut.', 'underground', 'Gumussuyu Mah. Inonu Cad. No:8', 'Istanbul', 'Beyoglu', 41.0370, 28.9850, 300, 18, ARRAY['covered', 'security', 'ev_charging', 'disabled_access', 'car_wash'], true, true, 4.7, 542),

  -- Levent
  ('d4e5f6a7-b8c9-0123-defa-234567890123', '00000000-0000-0000-0000-000000000001', 'Levent Is Merkezi Otopark', 'levent-is-merkezi-otopark', 'Levent is merkezleri bolgesinde, metro cikisina yakin profesyonel otopark.', 'garage', '4. Levent Mah. Buyukdere Cad. No:185', 'Istanbul', 'Besiktas', 41.0820, 29.0100, 500, 156, ARRAY['covered', 'security', 'ev_charging', 'disabled_access'], true, false, 4.0, 189),

  -- Uskudar
  ('e5f6a7b8-c9d0-1234-efab-345678901234', '00000000-0000-0000-0000-000000000001', 'Uskudar Sahil Acik Otopark', 'uskudar-sahil-acik-otopark', 'Deniz manzarali acik otopark. Vapur iskelesine 1 dakika.', 'open_lot', 'Mimar Sinan Mah. Sahil Yolu', 'Istanbul', 'Uskudar', 41.0260, 29.0160, 80, 0, ARRAY['security'], true, false, 3.8, 97),

  -- Sisli
  ('f6a7b8c9-d0e1-2345-fabc-456789012345', '00000000-0000-0000-0000-000000000001', 'Sisli City Park', 'sisli-city-park', 'Sisli merkezde, AVM''ye entegre modern yeralti otoparkı. Ucretsiz araba yikama.', 'underground', 'Merkez Mah. Halaskargazi Cad. No:220', 'Istanbul', 'Sisli', 41.0600, 28.9870, 350, 95, ARRAY['covered', 'security', 'car_wash', 'ev_charging', 'disabled_access', 'valet'], true, true, 4.6, 412),

  -- Bakirkoy
  ('a7b8c9d0-e1f2-3456-abcd-567890123456', '00000000-0000-0000-0000-000000000001', 'Bakirkoy Ozgurluk Meydani Park', 'bakirkoy-ozgurluk-meydani-park', 'Bakirkoy meydanina ve sahile yakin, uygun fiyatli otopark.', 'open_lot', 'Zuhuratbaba Mah. Istasyon Cad.', 'Istanbul', 'Bakirkoy', 40.9800, 28.8770, 120, 34, ARRAY['security', 'disabled_access'], true, false, 3.5, 64),

  -- Maltepe
  ('b8c9d0e1-f2a3-4567-bcde-678901234567', '00000000-0000-0000-0000-000000000001', 'Maltepe Sahil Otopark', 'maltepe-sahil-otopark', 'Maltepe sahil parkuru boyunca, genis acik alan otoparki. Hafta sonu yogun.', 'open_lot', 'Cevizli Mah. Bagdat Cad.', 'Istanbul', 'Maltepe', 40.9340, 29.1350, 200, 67, ARRAY['security', 'ev_charging'], true, false, 4.1, 178);

-- Fiyatlandirma kurallari
INSERT INTO pricing_rules (lot_id, name, type, amount, currency, min_duration_minutes, max_duration_minutes, applies_on, is_active, priority)
VALUES
  -- Kadikoy
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Saatlik', 'hourly', 35.00, 'TRY', 30, NULL, '{"days": [1,2,3,4,5,6,7]}', true, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Gunluk', 'daily', 200.00, 'TRY', 480, 1440, '{"days": [1,2,3,4,5,6,7]}', true, 0),

  -- Besiktas
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Saatlik', 'hourly', 45.00, 'TRY', 30, NULL, '{"days": [1,2,3,4,5,6,7]}', true, 1),
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Gunluk', 'daily', 250.00, 'TRY', 480, 1440, '{"days": [1,2,3,4,5,6,7]}', true, 0),

  -- Taksim
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Saatlik', 'hourly', 55.00, 'TRY', 30, NULL, '{"days": [1,2,3,4,5,6,7]}', true, 1),
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Gunluk', 'daily', 300.00, 'TRY', 480, 1440, '{"days": [1,2,3,4,5,6,7]}', true, 0),
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Hafta sonu', 'hourly', 65.00, 'TRY', 30, NULL, '{"days": [6,7], "hours": {"start": "10:00", "end": "22:00"}}', true, 2),

  -- Levent
  ('d4e5f6a7-b8c9-0123-defa-234567890123', 'Saatlik', 'hourly', 40.00, 'TRY', 30, NULL, '{"days": [1,2,3,4,5]}', true, 1),
  ('d4e5f6a7-b8c9-0123-defa-234567890123', 'Hafta sonu', 'hourly', 30.00, 'TRY', 30, NULL, '{"days": [6,7]}', true, 2),

  -- Uskudar
  ('e5f6a7b8-c9d0-1234-efab-345678901234', 'Saatlik', 'hourly', 25.00, 'TRY', 30, NULL, '{"days": [1,2,3,4,5,6,7]}', true, 1),

  -- Sisli
  ('f6a7b8c9-d0e1-2345-fabc-456789012345', 'Saatlik', 'hourly', 50.00, 'TRY', 30, NULL, '{"days": [1,2,3,4,5,6,7]}', true, 1),
  ('f6a7b8c9-d0e1-2345-fabc-456789012345', 'Gunluk', 'daily', 280.00, 'TRY', 480, 1440, '{"days": [1,2,3,4,5,6,7]}', true, 0),

  -- Bakirkoy
  ('a7b8c9d0-e1f2-3456-abcd-567890123456', 'Saatlik', 'hourly', 20.00, 'TRY', 30, NULL, '{"days": [1,2,3,4,5,6,7]}', true, 1),

  -- Maltepe
  ('b8c9d0e1-f2a3-4567-bcde-678901234567', 'Saatlik', 'hourly', 30.00, 'TRY', 30, NULL, '{"days": [1,2,3,4,5,6,7]}', true, 1),
  ('b8c9d0e1-f2a3-4567-bcde-678901234567', 'Gunluk', 'daily', 150.00, 'TRY', 480, 1440, '{"days": [1,2,3,4,5,6,7]}', true, 0);
