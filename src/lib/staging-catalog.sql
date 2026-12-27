-- Test catalogue only, included in stagingSetup after the two baseline files.
BEGIN;
INSERT INTO public.appliance_categories (name, slug, icon, display_order) VALUES
  ('Air conditioner','ac-repair','Snowflake',1),
  ('Washing machine','washing-machine-repair','WashingMachine',2),
  ('Refrigerator','refrigerator-repair','Thermometer',3),
  ('Television','television-repair','Monitor',4),
  ('Microwave','microwave-repair','Microwave',5),
  ('Water purifier','water-purifier-repair','Droplets',6),
  ('Water heater','geyser-repair','Flame',7),
  ('Electrical repairs','electrical-repairs','Zap',8);

INSERT INTO public.services (category_id, name, slug, base_inspection_fee, display_order)
SELECT c.id, s.name, s.slug, s.fee, s.position
FROM (VALUES
  ('ac-repair','AC Not Cooling / Gas Refill','ac-not-cooling',199,1),
  ('ac-repair','AC Deep Power Jet Service','ac-power-jet',299,2),
  ('washing-machine-repair','Washing Machine Drum & Motor','wm-drum-motor',149,1),
  ('refrigerator-repair','Fridge Not Cooling / Freezing','fridge-cooling',199,1),
  ('television-repair','TV Display & Sound Problems','tv-display-sound',249,1),
  ('microwave-repair','Microwave Not Heating','mw-not-heating',149,1),
  ('water-purifier-repair','Water Purifier Filter & Membrane','ro-filter-service',149,1),
  ('geyser-repair','Geyser Water Not Heating','geyser-heating',199,1),
  ('electrical-repairs','Short Circuit & MCB Tripping','electric-mcb',99,1)
) AS s(category,name,slug,fee,position)
JOIN public.appliance_categories c ON c.slug=s.category;

-- A non-sensitive marker for the local staging launcher. No customer data.
CREATE FUNCTION public.fixnow_staging_ready() RETURNS text
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
  SELECT 'fixnow-staging-v1'::text
  WHERE (SELECT count(*) FROM public.appliance_categories) >= 8
    AND (SELECT count(*) FROM public.services) >= 9
$$;
REVOKE ALL ON FUNCTION public.fixnow_staging_ready() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fixnow_staging_ready() TO anon, authenticated;
COMMIT;
