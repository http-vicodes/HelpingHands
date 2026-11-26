USE helping_hands;

-- Lookup tables 

INSERT INTO sectors (id, name) VALUES
    (1, 'Environment'),
    (2, 'Education'),
    (3, 'Community'),
    (4, 'Animals'),
    (5, 'Elderly Care'),
    (6, 'Health');

INSERT INTO opportunity_types (id, type) VALUES
    (1, 'One-off events'),
    (2, 'Regular weekly'),
    (3, 'Online / remote');


INSERT INTO skills (id, name, sector_id) VALUES
    (1,  'Gardening',        1),
    (2,  'Litter picking',   1),
    (3,  'Tutoring',         2),
    (4,  'Mentoring',        2),
    (5,  'Event support',    3),
    (6,  'Customer service', 3),
    (7,  'Animal handling',  4),
    (8,  'Dog walking',      4),
    (9,  'Companionship',    5),
    (10, 'First aid',        6),
    (11, 'Fitness coaching', 6),
    (12, 'Teamwork',         3),

    -- Environment
    (13, 'Conservation work',          1),
    (14, 'Tree planting',              1),
    (15, 'Recycling and sustainability', 1),

    -- Education
    (16, 'Reading support',            2),
    (17, 'Maths support',              2),
    (18, 'Language teaching',          2),
    (19, 'Digital skills teaching',    2),

    -- Community
    (20, 'Food handling',              3),
    (21, 'Fundraising',                3),
    (22, 'Admin support',              3),
    (23, 'Social media',               3),
    (24, 'Photography',                3),
    (25, 'Driving',                    3),
    (26, 'Translation',                3),
    (27, 'Communication',              3),
    (28, 'Leadership',                 3),

    -- Animals
    (29, 'Animal feeding and care',    4),
    (30, 'Kennel cleaning',            4),

    -- Elderly Care
    (31, 'Befriending',                5),
    (32, 'Tech help for older adults', 5),
    (33, 'Meal preparation',           5),

    -- Health
    (34, 'Mental health awareness',    6),
    (35, 'Sports coaching',            6);



-- Opportunities

INSERT INTO opportunities
    (id, name, organisation, location, start_datetime, end_datetime, capacity, sector_id, type_id)
VALUES
    (1, 'Leazes Park Clean-Up',      'Green Spaces Newcastle', 'Newcastle',     '2026-12-05 10:00:00', '2026-12-05 13:00:00', 18, 1, 1),
    (2, 'Riverside Tree Planting',   'Wear Valley Greens',     'Sunderland',    '2026-12-12 10:00:00', '2026-12-12 14:00:00', 15, 1, 1),
    (3, 'Food Bank Sorting Shift',   'Tyne Food Share',        'Gateshead',     '2026-12-01 09:30:00', '2026-12-01 12:30:00',  9, 3, 2),
    (4, 'Charity Fun Run Marshal',   'Run4Health North',       'Newcastle',     '2026-12-13 08:00:00', '2026-12-13 12:00:00', 24, 6, 1),
    (5, 'Homework Club Helper',      'Eastside Youth Hub',     'Newcastle',     '2026-12-02 16:00:00', '2026-12-02 18:00:00',  5, 2, 2),
    (6, 'Weekend Dog Walking',       'Paws North Rescue',      'Sunderland',    '2026-12-06 11:00:00', '2026-12-06 13:00:00',  7, 4, 2),
    (7, 'Online Reading Buddy',      'Bright Pages Literacy',  'Online',        '2026-12-03 18:00:00', '2026-12-03 19:00:00', 10, 2, 3),
    (8, 'Care Home Tea Afternoon',   'Silver Threads Care',    'Durham',        '2026-12-10 14:00:00', '2026-12-10 16:00:00',  6, 5, 1),
    (9, 'Autumn Beach Clean',        'Coastal Care North',     'South Shields', '2026-11-08 10:00:00', '2026-11-08 12:00:00', 12, 1, 1);

-- skills each opportunity wants

INSERT INTO opportunity_skills (opportunity_id, skill_id) VALUES
    (1, 2),  (1, 12),
    (2, 1),  (2, 12),
    (3, 5),  (3, 6),
    (4, 10), (4, 5),
    (5, 3),  (5, 4),
    (6, 8),  (6, 7),
    (7, 3),
    (8, 9),  (8, 6),
    (9, 2);