-- Update Scoops prep time to '< 5 mins' in live Supabase DB
UPDATE public.categories
SET prep_time_label = '< 5 mins'
WHERE id = 'scoops';

-- Ensure single matched item images for Shakes & Kiwi Mocktail
UPDATE public.menu_items SET image_url = '/images/items/shake-mango.jpg'      WHERE id = 'shake-mango';
UPDATE public.menu_items SET image_url = '/images/items/shake-pineapple.jpg'  WHERE id = 'shake-pineapple';
UPDATE public.menu_items SET image_url = '/images/items/shake-orange.jpg'     WHERE id = 'shake-orange';
UPDATE public.menu_items SET image_url = '/images/items/shake-chocochips.jpg' WHERE id = 'shake-choco-chips';
UPDATE public.menu_items SET image_url = '/images/items/kiwi-mocktail.jpg'    WHERE id = 'mock-kiwi';
