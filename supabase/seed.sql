-- MSGI One: 50 sample alumni (safe to re-run)
insert into public.profiles
  (id, full_name, batch_year, department, company, job_role, city, country, lat, lng, skills, open_to_mentor)
values
-- ===== INDIA (14) =====
('00000000-0000-4000-8000-000000000001','Priya Raman',2016,'Computer Science & Engineering','Zoho','Senior Software Engineer','Chennai','India',13.0827,80.2707,'{React,Java,"System Design"}',true),
('00000000-0000-4000-8000-000000000002','Karthik Subramanian',2014,'Information Technology','Infosys','Technology Lead','Chennai','India',13.0827,80.2707,'{Cloud,Java,DevOps}',true),
('00000000-0000-4000-8000-000000000003','Divya Lakshmi',2019,'Artificial Intelligence & Data Science','Freshworks','Data Analyst','Chennai','India',13.0827,80.2707,'{Python,SQL,"Data Science"}',false),
('00000000-0000-4000-8000-000000000004','Arun Kumar',2012,'Mechanical Engineering','Ashok Leyland','Manager, Design','Chennai','India',13.0827,80.2707,'{CAD,"Product Design"}',true),
('00000000-0000-4000-8000-000000000005','Meena Sundaram',2021,'Electronics & Communication Engineering','Tata Elxsi','Embedded Engineer','Madurai','India',9.9252,78.1198,'{Embedded,C++,IoT}',false),
('00000000-0000-4000-8000-000000000006','Vignesh Pandian',2017,'Civil Engineering','L&T Construction','Project Engineer','Madurai','India',9.9252,78.1198,'{Planning,AutoCAD}',false),
('00000000-0000-4000-8000-000000000007','Ramya Natarajan',2015,'MBA','HDFC Bank','Branch Manager','Coimbatore','India',11.0168,76.9558,'{Finance,Marketing}',true),
('00000000-0000-4000-8000-000000000008','Suresh Babu',2018,'Electrical & Electronics Engineering','Schneider Electric','Application Engineer','Coimbatore','India',11.0168,76.9558,'{"Power Systems",PLC}',false),
('00000000-0000-4000-8000-000000000009','Anitha Selvam',2013,'Computer Science & Engineering','Amazon','Software Development Engineer II','Bengaluru','India',12.9716,77.5946,'{Java,AWS,"System Design"}',true),
('00000000-0000-4000-8000-000000000010','Rohit Venkatesh',2020,'Information Technology','Flipkart','Backend Engineer','Bengaluru','India',12.9716,77.5946,'{Go,Kubernetes,Python}',false),
('00000000-0000-4000-8000-000000000011','Sangeetha Rajan',2011,'MCA','Wipro','Delivery Manager','Hyderabad','India',17.3850,78.4867,'{"Project Management",Agile}',true),
('00000000-0000-4000-8000-000000000012','Prakash Iyer',2022,'Biomedical Engineering','Siemens Healthineers','Service Engineer','Pune','India',18.5204,73.8567,'{"Medical Devices",Quality}',false),
('00000000-0000-4000-8000-000000000013','Nandhini Chelladurai',2010,'Architecture','Studio Lotus','Principal Architect','Delhi','India',28.6139,77.2090,'{Design,Sustainability,Revit}',true),
('00000000-0000-4000-8000-000000000014','Gopinath Murugan',2024,'Computer Science & Engineering','Cognizant','Programmer Analyst Trainee','Tiruchirappalli','India',10.7905,78.7047,'{JavaScript,React}',false),
-- ===== UNITED STATES (8) =====
('00000000-0000-4000-8000-000000000015','Aravind Krishnan',2012,'Computer Science & Engineering','Google','Staff Software Engineer','San Francisco','United States',37.7749,-122.4194,'{"Machine Learning",Python,"System Design"}',true),
('00000000-0000-4000-8000-000000000016','Lavanya Ramesh',2015,'Information Technology','Microsoft','Senior Program Manager','Seattle','United States',47.6062,-122.3321,'{"Product Management",Azure}',true),
('00000000-0000-4000-8000-000000000017','Harish Chandran',2017,'Artificial Intelligence & Data Science','Meta','Data Scientist','San Francisco','United States',37.7749,-122.4194,'{Python,Statistics,SQL}',false),
('00000000-0000-4000-8000-000000000018','Swetha Narayanan',2013,'Electronics & Communication Engineering','Texas Instruments','Design Engineer','Dallas','United States',32.7767,-96.7970,'{"VLSI","Analog Design"}',true),
('00000000-0000-4000-8000-000000000019','Deepak Raj',2018,'Computer Science & Engineering','JPMorgan Chase','Vice President, Engineering','New York','United States',40.7128,-74.0060,'{Java,"Fintech",Cloud}',false),
('00000000-0000-4000-8000-000000000020','Janani Balasubramanian',2019,'Biomedical Engineering','Moderna','Research Associate','Boston','United States',42.3601,-71.0589,'{Bioinformatics,"Lab Automation"}',false),
('00000000-0000-4000-8000-000000000021','Naveen Prabhu',2014,'Mechanical Engineering','Tesla','Manufacturing Engineer','Austin','United States',30.2672,-97.7431,'{"Lean Manufacturing",CAD}',true),
('00000000-0000-4000-8000-000000000022','Keerthana Mohan',2020,'MBA','Deloitte','Senior Consultant','Chicago','United States',41.8781,-87.6298,'{Consulting,Strategy,Finance}',false),
-- ===== UNITED KINGDOM (4) =====
('00000000-0000-4000-8000-000000000023','Vishnu Prasad',2013,'Computer Science & Engineering','Barclays','Technology Lead','London','United Kingdom',51.5074,-0.1278,'{Java,Cloud,Microservices}',true),
('00000000-0000-4000-8000-000000000024','Aishwarya Devi',2018,'Artificial Intelligence & Data Science','DeepMind','Research Engineer','London','United Kingdom',51.5074,-0.1278,'{"Machine Learning",Python}',false),
('00000000-0000-4000-8000-000000000025','Sathish Kannan',2011,'Civil Engineering','Arup','Structural Engineer','Manchester','United Kingdom',53.4808,-2.2426,'{"Structural Design",BIM}',true),
('00000000-0000-4000-8000-000000000026','Pooja Venkat',2021,'MBA','Standard Life Aberdeen','Business Analyst','Edinburgh','United Kingdom',55.9533,-3.1883,'{Analytics,Finance}',false),
-- ===== UNITED ARAB EMIRATES (5) =====
('00000000-0000-4000-8000-000000000027','Mohammed Irfan',2012,'Civil Engineering','Emaar Properties','Senior Project Manager','Dubai','United Arab Emirates',25.2048,55.2708,'{"Project Management",Planning}',true),
('00000000-0000-4000-8000-000000000028','Sowmya Raghavan',2016,'Computer Science & Engineering','Emirates NBD','Software Architect','Dubai','United Arab Emirates',25.2048,55.2708,'{Java,Banking,Cloud}',false),
('00000000-0000-4000-8000-000000000029','Balaji Srinivasan',2010,'Electrical & Electronics Engineering','ADNOC','Electrical Engineer','Abu Dhabi','United Arab Emirates',24.4539,54.3773,'{"Power Systems",Safety}',true),
('00000000-0000-4000-8000-000000000030','Fathima Begum',2017,'Information Technology','Careem','Product Manager','Dubai','United Arab Emirates',25.2048,55.2708,'{"Product Management",Analytics}',false),
('00000000-0000-4000-8000-000000000031','Raghul Dev',2019,'Mechanical Engineering','Dubai Airports','Maintenance Engineer','Dubai','United Arab Emirates',25.2048,55.2708,'{HVAC,Maintenance}',false),
-- ===== SINGAPORE (3) =====
('00000000-0000-4000-8000-000000000032','Meghana Rao',2014,'Computer Science & Engineering','Grab','Engineering Manager','Singapore','Singapore',1.3521,103.8198,'{Go,"Team Leadership",Cloud}',true),
('00000000-0000-4000-8000-000000000033','Ashwin Kumar',2016,'MBA','DBS Bank','Vice President, Risk','Singapore','Singapore',1.3521,103.8198,'{Finance,Risk,Analytics}',true),
('00000000-0000-4000-8000-000000000034','Deepa Shankar',2020,'Artificial Intelligence & Data Science','Shopee','Data Engineer','Singapore','Singapore',1.3521,103.8198,'{Python,Spark,SQL}',false),
-- ===== CANADA (3) =====
('00000000-0000-4000-8000-000000000035','Surya Narayan',2015,'Computer Science & Engineering','Shopify','Senior Developer','Toronto','Canada',43.6532,-79.3832,'{Ruby,React,GraphQL}',true),
('00000000-0000-4000-8000-000000000036','Bhavani Sekar',2018,'Biomedical Engineering','Medtronic','Quality Engineer','Toronto','Canada',43.6532,-79.3832,'{"Medical Devices",Regulatory}',false),
('00000000-0000-4000-8000-000000000037','Tamilselvan Arasu',2012,'Civil Engineering','AECOM','Transportation Engineer','Vancouver','Canada',49.2827,-123.1207,'{"Transport Planning",GIS}',true),
-- ===== AUSTRALIA (3) =====
('00000000-0000-4000-8000-000000000038','Gayathri Menon',2017,'Information Technology','Atlassian','Software Engineer','Sydney','Australia',-33.8688,151.2093,'{Java,React,DevOps}',false),
('00000000-0000-4000-8000-000000000039','Manoj Pillai',2013,'Mechanical Engineering','BHP','Mining Equipment Engineer','Melbourne','Australia',-37.8136,144.9631,'{Maintenance,"Reliability"}',true),
('00000000-0000-4000-8000-000000000040','Roshni Thomas',2021,'MBA','Commonwealth Bank','Business Analyst','Sydney','Australia',-33.8688,151.2093,'{Analytics,Banking}',false),
-- ===== GERMANY (2) =====
('00000000-0000-4000-8000-000000000041','Dinesh Chakravarthy',2014,'Mechanical Engineering','BMW Group','Powertrain Engineer','Munich','Germany',48.1351,11.5820,'{"Electric Vehicles",CAD,Simulation}',true),
('00000000-0000-4000-8000-000000000042','Kavya Hariharan',2019,'Computer Science & Engineering','SAP','Software Developer','Berlin','Germany',52.5200,13.4050,'{ABAP,Cloud,TypeScript}',false),
-- ===== QATAR (2) =====
('00000000-0000-4000-8000-000000000043','Senthil Nathan',2011,'Electrical & Electronics Engineering','QatarEnergy','Senior Electrical Engineer','Doha','Qatar',25.2854,51.5310,'{"Power Systems",Safety}',true),
('00000000-0000-4000-8000-000000000044','Ilakkiya Palani',2018,'Architecture','Msheireb Properties','Architect','Doha','Qatar',25.2854,51.5310,'{Design,Revit,"Urban Planning"}',false),
-- ===== SAUDI ARABIA (1) =====
('00000000-0000-4000-8000-000000000045','Abdul Rahman',2013,'Civil Engineering','Saudi Aramco','Project Engineer','Riyadh','Saudi Arabia',24.7136,46.6753,'{Construction,"Project Management"}',true),
-- ===== MALAYSIA (1) =====
('00000000-0000-4000-8000-000000000046','Yazhini Elango',2020,'Information Technology','Petronas Digital','Systems Analyst','Kuala Lumpur','Malaysia',3.1390,101.6869,'{SAP,Analytics}',false),
-- ===== IRELAND (1) =====
('00000000-0000-4000-8000-000000000047','Hari Prasath',2016,'Computer Science & Engineering','Stripe','Software Engineer','Dublin','Ireland',53.3498,-6.2603,'{Ruby,Payments,APIs}',true),
-- ===== NETHERLANDS (1) =====
('00000000-0000-4000-8000-000000000048','Nisha Ramanathan',2015,'Electronics & Communication Engineering','ASML','Systems Engineer','Amsterdam','Netherlands',52.3676,4.9041,'{Optics,"Systems Engineering"}',true),
-- ===== JAPAN (1) =====
('00000000-0000-4000-8000-000000000049','Siva Ganesh',2017,'Mechanical Engineering','Toyota','Production Engineer','Tokyo','Japan',35.6762,139.6503,'{Kaizen,Robotics}',false),
-- ===== NEW ZEALAND (1) =====
('00000000-0000-4000-8000-000000000050','Thenmozhi Arul',2022,'MCA','Xero','Junior Developer','Auckland','New Zealand',-36.8485,174.7633,'{JavaScript,Node.js,SQL}',false)
on conflict (id) do nothing;