USE helping_hands;

-- DEMO DATA ONLY: these accounts have no Clerk ID and cannot authenticate.
INSERT INTO users (name, email, clerk_user_id) VALUES
    ('Alex Morgan', 'demo.applicant.01@example.test', NULL),
    ('Sam Taylor', 'demo.applicant.02@example.test', NULL),
    ('Jordan Patel', 'demo.applicant.03@example.test', NULL),
    ('Riley Thompson', 'demo.applicant.04@example.test', NULL),
    ('Casey Williams', 'demo.applicant.05@example.test', NULL),
    ('Jamie Brown', 'demo.applicant.06@example.test', NULL),
    ('Aisha Khan', 'demo.applicant.07@example.test', NULL),
    ('Morgan Davies', 'demo.applicant.08@example.test', NULL),
    ('Taylor Reed', 'demo.applicant.09@example.test', NULL),
    ('Finley Clark', 'demo.applicant.10@example.test', NULL),
    ('Priya Shah', 'demo.applicant.11@example.test', NULL),
    ('Noah Ellis', 'demo.applicant.12@example.test', NULL);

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
    (id, name, description, organisation, location, start_datetime, end_datetime, capacity, sector_id, type_id)
VALUES
    (1, 'Leazes Park Clean-Up', 'Join the Green Spaces Newcastle team to collect litter, clear leaves from paths and tidy the flower beds around the lake. Gloves, bags and litter pickers are provided. Wear old clothes and comfortable shoes.', 'Green Spaces Newcastle', 'Newcastle', '2026-12-05 10:00:00', '2026-12-05 13:00:00', 18, 1, 1),
    (2, 'Riverside Tree Planting', 'Help plant native trees along the Wear to improve local habitats and reduce riverbank erosion. Tools and a short safety briefing are provided. Bring sturdy footwear and clothes suitable for outdoor work.', 'Wear Valley Greens', 'Sunderland', '2026-12-12 10:00:00', '2026-12-12 14:00:00', 15, 1, 1),
    (3, 'Food Bank Sorting Shift', 'Sort donated food, check dates and prepare parcels for local households. A coordinator will show you the process, and no previous experience is needed. Please wear comfortable clothes suitable for light lifting.', 'Tyne Food Share', 'Gateshead', '2026-12-01 09:30:00', '2026-12-01 12:30:00', 9, 3, 2),
    (4, 'Charity Fun Run Marshal', 'Welcome runners, direct participants around the course and help keep the event safe and cheerful. A course briefing and high-visibility vest are provided. Please be prepared to stand outdoors for the event.', 'Run4Health North', 'Newcastle', '2026-12-13 08:00:00', '2026-12-13 12:00:00', 24, 6, 1),
    (5, 'Homework Club Helper', 'Support school-age pupils with reading, homework and revision in a friendly after-school club. Staff are always present and will pair you with activities suited to your confidence and subject knowledge.', 'Eastside Youth Hub', 'Newcastle', '2026-12-02 16:00:00', '2026-12-02 18:00:00', 5, 2, 2),
    (6, 'Weekend Dog Walking', 'Take shelter dogs for a supervised walk and help them get the exercise and social contact they need. The rescue team provides an introduction to each dog and guidance on handling. Wear weather-appropriate clothes.', 'Paws North Rescue', 'Sunderland', '2026-12-06 11:00:00', '2026-12-06 13:00:00', 7, 4, 2),
    (7, 'Online Reading Buddy', 'Meet a young reader online for a relaxed one-to-one reading session. Help them practise reading aloud and build confidence. Session materials and safeguarding guidance are provided before your first meeting.', 'Bright Pages Literacy', 'Online', '2026-12-03 18:00:00', '2026-12-03 19:00:00', 10, 2, 3),
    (8, 'Care Home Tea Afternoon', 'Spend an afternoon chatting with residents, serving refreshments and helping with light activity-table tasks. Care-home staff will be on hand throughout, and no care experience is required.', 'Silver Threads Care', 'Durham', '2026-12-10 14:00:00', '2026-12-10 16:00:00', 6, 5, 1),
    (9, 'Autumn Beach Clean', 'Work with Coastal Care North to remove litter from the shoreline and record the types of waste collected. Bags, gloves and a safety briefing are provided. Meet at the main promenade entrance.', 'Coastal Care North', 'South Shields', '2026-11-08 10:00:00', '2026-11-08 12:00:00', 12, 1, 1),
    (10, 'Community Food Pantry Packing Shift', 'Sort shelf-stable donations, check use-by dates and pack grocery parcels for local households. A pantry coordinator will explain safe food handling, and no previous experience is needed.', 'Tyne Food Share', 'Gateshead', '2026-12-15 09:00:00', '2026-12-15 12:00:00', 8, 3, 2),
    (11, 'Digital Confidence Drop-in Helper', 'Help older adults practise everyday tasks such as using video calls, adjusting phone settings and spotting suspicious messages. Staff will be present, and volunteers should be patient rather than take control of a visitor''s device.', 'Silver Threads Care', 'Durham', '2026-12-16 10:00:00', '2026-12-16 12:00:00', 4, 5, 1),
    (12, 'Online English Conversation Partner', 'Join a small online conversation group for adult English learners. Use simple prompts to help participants practise speaking and build confidence. Session guidance is provided; teaching qualifications are not required.', 'Bright Pages Literacy', 'Online', '2026-12-17 18:00:00', '2026-12-17 19:00:00', 12, 2, 3),
    (13, 'Winter Wildlife Habitat Survey', 'Walk a marked route with a local conservation team, record signs of wildlife and note any litter or path issues. Training and recording sheets are provided, and no wildlife-survey experience is required.', 'North Pennines Conservation', 'Hexham', '2026-12-19 09:00:00', '2026-12-19 13:00:00', 10, 1, 1),
    (14, 'Animal Shelter Enrichment Assistant', 'Prepare enrichment activities, refresh water bowls and help keep the animal areas tidy. Shelter staff will introduce you to the animals and explain safe handling before the shift.', 'Paws North Rescue', 'Gateshead', '2026-12-20 10:00:00', '2026-12-20 13:00:00', 6, 4, 2),
    (15, 'Inclusive Community Sports Session Assistant', 'Help set up equipment, welcome participants and support adapted games at a relaxed community sports session. Coaches lead all activities and provide a briefing before the session.', 'Active North East', 'Sunderland', '2026-12-22 16:00:00', '2026-12-22 19:00:00', 8, 6, 2),
    (16, 'Winter Wellbeing Befriending Calls', 'Make scheduled, friendly check-in calls to older residents who have opted into the programme. A coordinator provides conversation guidance and support; this is a befriending role, not a counselling service.', 'Silver Threads Care', 'Online', '2026-12-23 14:00:00', '2026-12-23 16:00:00', 10, 5, 3),
    (17, 'Community Meal Delivery Volunteer', 'Deliver prepared meals to residents on a short, coordinator-planned route and let the team know when each delivery is complete. Volunteers need access to a roadworthy vehicle with appropriate insurance; route and safety guidance are provided.', 'Silver Threads Care', 'Durham', '2026-12-28 11:00:00', '2026-12-28 14:00:00', 5, 5, 1),
    (18, 'Charity Shop Stock and Customer Support', 'Sort donated clothing and household items, prepare displays and welcome customers. The shop supervisor will explain the till and sorting process, so previous retail experience is not necessary.', 'Wearside Reuse', 'Sunderland', '2026-12-29 10:00:00', '2026-12-29 13:00:00', 4, 3, 2),
    (19, 'Accessible Family Craft Session Helper', 'Help prepare simple craft materials, welcome families and keep activity tables tidy during a relaxed community session. Youth hub staff lead the activities and are available throughout.', 'Eastside Youth Hub', 'Newcastle', '2027-01-09 10:00:00', '2027-01-09 13:00:00', 6, 2, 1),
    (20, 'Community Garden Winter Prep', 'Help prune hardy plants, clear paths and prepare raised beds for spring planting. Tools and a safety briefing are provided; wear sturdy footwear and clothes suitable for outdoor work.', 'Green Spaces Newcastle', 'Newcastle', '2027-01-16 10:00:00', '2027-01-16 13:00:00', 12, 1, 1);

-- DEMO DATA ONLY: sample applications for future opportunities.
INSERT INTO applications (opportunity_id, user_id, status)
SELECT demo_applications.opportunity_id, users.id, demo_applications.application_status
FROM (
    SELECT 2 AS opportunity_id, 'demo.applicant.01@example.test' AS email, 'pending' AS application_status
    UNION ALL SELECT 2, 'demo.applicant.03@example.test', 'accepted'
    UNION ALL SELECT 2, 'demo.applicant.07@example.test', 'pending'
    UNION ALL SELECT 2, 'demo.applicant.10@example.test', 'pending'
    UNION ALL SELECT 4, 'demo.applicant.02@example.test', 'pending'
    UNION ALL SELECT 4, 'demo.applicant.04@example.test', 'accepted'
    UNION ALL SELECT 4, 'demo.applicant.06@example.test', 'pending'
    UNION ALL SELECT 4, 'demo.applicant.08@example.test', 'pending'
    UNION ALL SELECT 4, 'demo.applicant.11@example.test', 'pending'
    UNION ALL SELECT 4, 'demo.applicant.12@example.test', 'accepted'
    UNION ALL SELECT 8, 'demo.applicant.01@example.test', 'pending'
    UNION ALL SELECT 8, 'demo.applicant.05@example.test', 'accepted'
    UNION ALL SELECT 8, 'demo.applicant.09@example.test', 'pending'
    UNION ALL SELECT 10, 'demo.applicant.02@example.test', 'pending'
    UNION ALL SELECT 10, 'demo.applicant.05@example.test', 'pending'
    UNION ALL SELECT 10, 'demo.applicant.07@example.test', 'accepted'
    UNION ALL SELECT 10, 'demo.applicant.10@example.test', 'pending'
    UNION ALL SELECT 11, 'demo.applicant.03@example.test', 'pending'
    UNION ALL SELECT 11, 'demo.applicant.06@example.test', 'accepted'
    UNION ALL SELECT 12, 'demo.applicant.01@example.test', 'pending'
    UNION ALL SELECT 12, 'demo.applicant.04@example.test', 'accepted'
    UNION ALL SELECT 12, 'demo.applicant.08@example.test', 'pending'
    UNION ALL SELECT 12, 'demo.applicant.11@example.test', 'pending'
    UNION ALL SELECT 13, 'demo.applicant.02@example.test', 'accepted'
    UNION ALL SELECT 13, 'demo.applicant.05@example.test', 'pending'
    UNION ALL SELECT 13, 'demo.applicant.09@example.test', 'pending'
    UNION ALL SELECT 13, 'demo.applicant.12@example.test', 'accepted'
    UNION ALL SELECT 14, 'demo.applicant.03@example.test', 'pending'
    UNION ALL SELECT 14, 'demo.applicant.07@example.test', 'accepted'
    UNION ALL SELECT 14, 'demo.applicant.10@example.test', 'pending'
    UNION ALL SELECT 15, 'demo.applicant.01@example.test', 'accepted'
    UNION ALL SELECT 15, 'demo.applicant.06@example.test', 'pending'
    UNION ALL SELECT 15, 'demo.applicant.08@example.test', 'pending'
    UNION ALL SELECT 15, 'demo.applicant.11@example.test', 'accepted'
    UNION ALL SELECT 15, 'demo.applicant.12@example.test', 'pending'
    UNION ALL SELECT 16, 'demo.applicant.02@example.test', 'pending'
    UNION ALL SELECT 16, 'demo.applicant.04@example.test', 'accepted'
    UNION ALL SELECT 16, 'demo.applicant.09@example.test', 'pending'
    UNION ALL SELECT 16, 'demo.applicant.10@example.test', 'pending'
    UNION ALL SELECT 17, 'demo.applicant.05@example.test', 'accepted'
    UNION ALL SELECT 17, 'demo.applicant.07@example.test', 'pending'
    UNION ALL SELECT 18, 'demo.applicant.03@example.test', 'pending'
    UNION ALL SELECT 18, 'demo.applicant.08@example.test', 'accepted'
    UNION ALL SELECT 19, 'demo.applicant.01@example.test', 'pending'
    UNION ALL SELECT 19, 'demo.applicant.09@example.test', 'accepted'
    UNION ALL SELECT 19, 'demo.applicant.11@example.test', 'pending'
    UNION ALL SELECT 20, 'demo.applicant.02@example.test', 'accepted'
    UNION ALL SELECT 20, 'demo.applicant.04@example.test', 'pending'
    UNION ALL SELECT 20, 'demo.applicant.06@example.test', 'pending'
    UNION ALL SELECT 20, 'demo.applicant.12@example.test', 'accepted'
) AS demo_applications
JOIN users ON users.email = demo_applications.email;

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
    (9, 2),
    (10, 20), (10, 22), (10, 12),
    (11, 32), (11, 9),  (11, 6),
    (12, 18), (12, 26), (12, 27),
    (13, 13), (13, 12), (13, 14),
    (14, 7),  (14, 29), (14, 30),
    (15, 10), (15, 11), (15, 35), (15, 27),
    (16, 9),  (16, 31), (16, 34), (16, 27),
    (17, 25), (17, 33), (17, 31),
    (18, 6),  (18, 22), (18, 12),
    (19, 5),  (19, 4),  (19, 27),
    (20, 1),  (20, 14), (20, 12);