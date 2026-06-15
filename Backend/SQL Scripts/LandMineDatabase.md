USE LandMineDB;

<!-- Create the databse tables -->
CREATE TABLE `LandMineDB`.`User` (
  `UserID` INT NOT NULL AUTO_INCREMENT,
  `FirstName` VARCHAR(45) NOT NULL,
  `Surname` VARCHAR(45) NOT NULL,
  `Email` VARCHAR(45) NOT NULL,
  `PasswordHash` VARCHAR(255) NOT NULL,
  `PhoneNumber` VARCHAR(45) NOT NULL,
  `UserType` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`UserID`));

CREATE TABLE `LandMineDB`.`Buyer` (
  `BuyerID` INT NOT NULL AUTO_INCREMENT,
  `UserID` INT NOT NULL,
  PRIMARY KEY (`BuyerID`),
FOREIGN KEY(`UserID`) REFERENCES `User`(`UserID`)) ;

CREATE TABLE `LandMineDB`.`Seller` (
  `SellerID` INT NOT NULL AUTO_INCREMENT,
  `UserID` INT NOT NULL,
  PRIMARY KEY (`SellerID`),
FOREIGN KEY(`UserID`) REFERENCES `User`(`UserID`)) ;

CREATE TABLE `LandMineDB`.`Admin` (
  `AdminID` INT NOT NULL AUTO_INCREMENT,
  `UserID` INT NOT NULL,
  PRIMARY KEY (`AdminID`),
FOREIGN KEY(`UserID`) REFERENCES `User`(`UserID`));

CREATE TABLE `LandMineDB`.`ListingTier` (
  `TierID` INT NOT NULL AUTO_INCREMENT,
  `Name` VARCHAR(45) NOT NULL,
  `Price` DECIMAL NOT NULL,
  `Duration` INT NOT NULL,
  `Featured` BOOLEAN NOT NULL,
  PRIMARY KEY (`TierID`));

CREATE TABLE `LandMineDB`.`PropertyListing` (
  `ListingID` INT NOT NULL AUTO_INCREMENT,
  `SellerID` INT NOT NULL,
  `TierID` INT NOT NULL,
  `Title` VARCHAR(45) NOT NULL,
  `Description` VARCHAR(3000) NOT NULL,
  `Price` DECIMAL NOT NULL,
  `Address` VARCHAR(100) NULL,
  `NumBedrooms` DECIMAL NOT NULL,
  `NumBathrooms` INT NOT NULL,
  `NumParkings` INT NULL,
  `Status` VARCHAR(45) NOT NULL,
  `CreatedDate` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ListingID`),
FOREIGN KEY(`SellerID`) REFERENCES `Seller`(`SellerID`),
FOREIGN KEY(`TierID`) REFERENCES `ListingTier`(`TierID`));

CREATE TABLE Payment (
    `PaymentID` INT AUTO_INCREMENT PRIMARY KEY,
    `ListingID` INT NOT NULL,
    `SellerID` INT NOT NULL,
    `Amount` DECIMAL(10,0) NOT NULL,
    `PaymentDate` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `PaymentStatus` VARCHAR(45) NOT NULL DEFAULT 'Not Paid',

    CONSTRAINT fk_payment_listing
        FOREIGN KEY (ListingID)
        REFERENCES PropertyListing(ListingID)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_payment_seller
        FOREIGN KEY (SellerID)
        REFERENCES Seller(SellerID)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE `LandMineDB`.`Amenity` (
  `AmenityID` INT NOT NULL AUTO_INCREMENT,
  `Name` VARCHAR(45) NOT NULL,
  `Description` VARCHAR(150) NULL,
  PRIMARY KEY (`AmenityID`));

CREATE TABLE `LandMineDB`.`PropertyAmenity` (
  `ListingID` INT NOT NULL,
  `AmenityID` INT NOT NULL,
  PRIMARY KEY (`ListingID`, `AmenityID`),
FOREIGN KEY(`ListingID`) REFERENCES `PropertyListing`(`ListingID`),
FOREIGN KEY(`AmenityID`) REFERENCES `Amenity`(`AmenityID`));

CREATE TABLE `LandMineDB`.`SavedProperty` (
  `BuyerID` INT NOT NULL,
  `ListingID` INT NOT NULL,
  `DateSaved` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`BuyerID`, `ListingID`),
FOREIGN KEY(`BuyerID`) REFERENCES `Buyer`(`BuyerID`),
FOREIGN KEY(`ListingID`) REFERENCES `PropertyListing`(`ListingID`));

CREATE TABLE `LandMineDB`.`Agency` (
  `AgencyID` INT NOT NULL AUTO_INCREMENT,
  `Name` VARCHAR(45) NOT NULL,
  `Description` VARCHAR(300) NULL,
  `ContactInfo` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`AgencyID`));

  CREATE TABLE `LandMineDB`.`SellerAgency` (
  `SellerID` INT NOT NULL,
  `AgencyID` INT NOT NULL,
  PRIMARY KEY (`SellerID`, `AgencyID`),
FOREIGN KEY(`SellerID`) REFERENCES `Seller`(`SellerID`),
FOREIGN KEY(`AgencyID`) REFERENCES `Agency`(`AgencyID`));

<!-- Alter the foreign key constraints to cascade deletion queries -->
ALTER TABLE Buyer
DROP FOREIGN KEY Buyer_ibfk_1,
ADD CONSTRAINT fk_buyer_user
FOREIGN KEY (UserID) REFERENCES User(UserID)
ON DELETE CASCADE;

ALTER TABLE Seller
DROP FOREIGN KEY Seller_ibfk_1,
ADD CONSTRAINT fk_seller_user
FOREIGN KEY (UserID) REFERENCES User(UserID)
ON DELETE CASCADE;

ALTER TABLE Admin
DROP FOREIGN KEY Admin_ibfk_1,
ADD CONSTRAINT fk_admin_user
FOREIGN KEY (UserID) REFERENCES User(UserID)
ON DELETE CASCADE;

ALTER TABLE PropertyListing
DROP FOREIGN KEY PropertyListing_ibfk_1,
ADD CONSTRAINT fk_listing_seller
FOREIGN KEY (SellerID) REFERENCES Seller(SellerID)
ON DELETE CASCADE;

ALTER TABLE PropertyListing
DROP FOREIGN KEY PropertyListing_ibfk_2,
ADD CONSTRAINT fk_listing_tier
FOREIGN KEY (TierID) REFERENCES ListingTier(TierID)
ON DELETE RESTRICT;

ALTER TABLE PropertyAmenity
DROP FOREIGN KEY PropertyAmenity_ibfk_1,
ADD CONSTRAINT fk_pa_listing
FOREIGN KEY (ListingID) REFERENCES PropertyListing(ListingID)
ON DELETE CASCADE;

ALTER TABLE PropertyAmenity
DROP FOREIGN KEY PropertyAmenity_ibfk_2,
ADD CONSTRAINT fk_pa_amenity
FOREIGN KEY (AmenityID) REFERENCES Amenity(AmenityID)
ON DELETE CASCADE;

ALTER TABLE SavedProperty
DROP FOREIGN KEY SavedProperty_ibfk_1,
ADD CONSTRAINT fk_saved_buyer
FOREIGN KEY (BuyerID) REFERENCES Buyer(BuyerID)
ON DELETE CASCADE;

ALTER TABLE SavedProperty
DROP FOREIGN KEY SavedProperty_ibfk_2,
ADD CONSTRAINT fk_saved_listing
FOREIGN KEY (ListingID) REFERENCES PropertyListing(ListingID)
ON DELETE CASCADE;

ALTER TABLE SellerAgency
DROP FOREIGN KEY SellerAgency_ibfk_1,
ADD CONSTRAINT fk_sa_seller
FOREIGN KEY (SellerID) REFERENCES Seller(SellerID)
ON DELETE CASCADE;

ALTER TABLE SellerAgency
DROP FOREIGN KEY SellerAgency_ibfk_2,
ADD CONSTRAINT fk_sa_agency
FOREIGN KEY (AgencyID) REFERENCES Agency(AgencyID)
ON DELETE CASCADE;

<!-- Alter the Email column to ensure each one is unique -->
ALTER TABLE User ADD UNIQUE (Email);

<!-- Changing status to an ENUM field -->
ALTER TABLE PropertyListing 
MODIFY Status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending';

<!-- Allows sellers to either be independent or have agencies -->
ALTER TABLE PropertyListing
ADD COLUMN AgencyID INT NULL,
ADD FOREIGN KEY (AgencyID) REFERENCES Agency(AgencyID);

<!-- Allows the upload of media on the web app -->
CREATE TABLE Media (
  MediaID INT AUTO_INCREMENT PRIMARY KEY,
  ListingID INT NOT NULL,
  Url VARCHAR(500) NOT NULL,
  MediaType ENUM('Image', 'Video') NOT NULL DEFAULT 'Image',
  IsPrimary BOOLEAN DEFAULT FALSE,
  DisplayOrder INT DEFAULT 0,
  UploadedAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (ListingID)
    REFERENCES PropertyListing(ListingID)
    ON DELETE CASCADE
);

<!-- Insert values into listing tier table and amenities table -->
INSERT INTO ListingTier (Name, Price, Duration, Featured) VALUES
('Basic', 800.00, 30, FALSE),
('Standard', 1200.00, 60, FALSE),
('Premium', 2000.00, 90, TRUE);

INSERT INTO Amenity (Name, Description) VALUES
('WiFi', 'High-speed internet connectivity'),
('Air Conditioning', 'Cooling system installed'),
('Heating', 'Heating system available'),
('Parking', 'Dedicated parking space'),
('Garage', 'Covered vehicle storage'),
('Swimming Pool', 'Private or shared pool'),
('Gym', 'Fitness facility access'),
('Security', '24/7 security services'),
('Garden', 'Outdoor garden space'),
('Balcony', 'Private balcony'),
('Elevator', 'Lift access'),
('Furnished', 'Fully furnished property'),
('Pet Friendly', 'Pets are allowed'),
('Laundry', 'Laundry facilities available'),
('Fireplace', 'Indoor fireplace'),
('Solar Panels', 'Renewable energy system'),
('Backup Power', 'Generator or inverter backup'),
('Water Tank', 'Water storage system'),
('CCTV', 'Security camera system'),
('Gated Community', 'Secure gated area');

<!-- Added a unique constraint to the amenity name to avoid duplicates-->
ALTER TABLE Amenity ADD UNIQUE (Name);

<!-- Added indexes to improve query speed -->
CREATE INDEX idx_listing_status ON PropertyListing(Status);
CREATE INDEX idx_listing_tier ON PropertyListing(TierID);
CREATE INDEX idx_pa_listing ON PropertyAmenity(ListingID);
CREATE INDEX idx_pa_amenity ON PropertyAmenity(AmenityID);
CREATE INDEX idx_media_primary ON Media(ListingID, IsPrimary);

<!-- Added attributes to track deleted listings -->
ALTER TABLE PropertyListing
ADD IsDeleted BOOLEAN NOT NULL DEFAULT FALSE,
ADD DeletedAt DATETIME NULL;

<!-- Approval columns to track admin approval of listings -->
ALTER TABLE PropertyListing
ADD ApprovedBy INT NULL,
ADD ApprovedAt DATETIME NULL,
ADD RejectionReason VARCHAR(255) NULL;

ALTER TABLE Payment
MODIFY PaymentStatus VARCHAR(45) NOT NULL DEFAULT 'Pending';

<!-- Insert values into the rest of the database tables-->
START TRANSACTION;

INSERT INTO ListingTier (Name, Price, Duration, Featured)
SELECT 'Basic', 800.00, 30, FALSE
WHERE NOT EXISTS (
    SELECT 1 FROM ListingTier WHERE Name = 'Basic'
);

INSERT INTO ListingTier (Name, Price, Duration, Featured)
SELECT 'Standard', 1200.00, 60, FALSE
WHERE NOT EXISTS (
    SELECT 1 FROM ListingTier WHERE Name = 'Standard'
);

INSERT INTO ListingTier (Name, Price, Duration, Featured)
SELECT 'Premium', 2000.00, 90, TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM ListingTier WHERE Name = 'Premium'
);

INSERT IGNORE INTO Amenity (Name, Description) VALUES
('WiFi', 'High-speed internet connectivity'),
('Air Conditioning', 'Cooling system installed'),
('Heating', 'Heating system available'),
('Parking', 'Dedicated parking space'),
('Garage', 'Covered vehicle storage'),
('Swimming Pool', 'Private or shared pool'),
('Gym', 'Fitness facility access'),
('Security', '24/7 security services'),
('Garden', 'Outdoor garden space'),
('Balcony', 'Private balcony'),
('Elevator', 'Lift access'),
('Furnished', 'Fully furnished property'),
('Pet Friendly', 'Pets are allowed'),
('Laundry', 'Laundry facilities available'),
('Fireplace', 'Indoor fireplace'),
('Solar Panels', 'Renewable energy system'),
('Backup Power', 'Generator or inverter backup'),
('Water Tank', 'Water storage system'),
('CCTV', 'Security camera system'),
('Gated Community', 'Secure gated area');

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Urban Nest Realty', 'Modern real estate agency specialising in city apartments and premium residential properties.', '011 456 7890'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Urban Nest Realty'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Prime Property Group', 'Residential property agency focused on family homes and estates.', '012 345 6789'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Prime Property Group'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Golden Key Estates', 'Agency specialising in luxury homes and investment properties.', '021 789 4561'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Golden Key Estates'
);

INSERT INTO User (FirstName, Surname, Email, PasswordHash, PhoneNumber, UserType)
VALUES
(
    'Thabo',
    'Mokoena',
    'thabo.seller@landmine.co.za',
    '$2b$10$CwTycUXWue0Thq9StjUM0uJ8QpRHLaaDpP7SgD1J33hZSmg6K9lQi',
    '0712345678',
    'Seller'
)
ON DUPLICATE KEY UPDATE Email = Email;

INSERT INTO User (FirstName, Surname, Email, PasswordHash, PhoneNumber, UserType)
VALUES
(
    'Lerato',
    'Dlamini',
    'lerato.seller@landmine.co.za',
    '$2b$10$CwTycUXWue0Thq9StjUM0uJ8QpRHLaaDpP7SgD1J33hZSmg6K9lQi',
    '0723456789',
    'Seller'
)
ON DUPLICATE KEY UPDATE Email = Email;

INSERT INTO User (FirstName, Surname, Email, PasswordHash, PhoneNumber, UserType)
VALUES
(
    'Sipho',
    'Khumalo',
    'sipho.seller@landmine.co.za',
    '$2b$10$CwTycUXWue0Thq9StjUM0uJ8QpRHLaaDpP7SgD1J33hZSmg6K9lQi',
    '0734567890',
    'Seller'
)
ON DUPLICATE KEY UPDATE Email = Email;

INSERT INTO User (FirstName, Surname, Email, PasswordHash, PhoneNumber, UserType)
VALUES
(
    'Admin',
    'User',
    'admin@landmine.co.za',
    '$2b$10$CwTycUXWue0Thq9StjUM0uJ8QpRHLaaDpP7SgD1J33hZSmg6K9lQi',
    '0745678901',
    'Admin'
)
ON DUPLICATE KEY UPDATE Email = Email;

INSERT INTO Seller (UserID)
SELECT UserID
FROM User
WHERE Email = 'thabo.seller@landmine.co.za'
AND NOT EXISTS (
    SELECT 1
    FROM Seller
    WHERE UserID = (
        SELECT UserID FROM User WHERE Email = 'thabo.seller@landmine.co.za'
    )
);

INSERT INTO Seller (UserID)
SELECT UserID
FROM User
WHERE Email = 'lerato.seller@landmine.co.za'
AND NOT EXISTS (
    SELECT 1
    FROM Seller
    WHERE UserID = (
        SELECT UserID FROM User WHERE Email = 'lerato.seller@landmine.co.za'
    )
);

INSERT INTO Seller (UserID)
SELECT UserID
FROM User
WHERE Email = 'sipho.seller@landmine.co.za'
AND NOT EXISTS (
    SELECT 1
    FROM Seller
    WHERE UserID = (
        SELECT UserID FROM User WHERE Email = 'sipho.seller@landmine.co.za'
    )
);

INSERT INTO Admin (UserID)
SELECT UserID
FROM User
WHERE Email = 'admin@landmine.co.za'
AND NOT EXISTS (
    SELECT 1
    FROM Admin
    WHERE UserID = (
        SELECT UserID FROM User WHERE Email = 'admin@landmine.co.za'
    )
);

INSERT IGNORE INTO SellerAgency (SellerID, AgencyID)
VALUES
(
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'thabo.seller@landmine.co.za'
        )
    ),
    (
        SELECT AgencyID
        FROM Agency
        WHERE Name = 'Urban Nest Realty'
    )
);

INSERT IGNORE INTO SellerAgency (SellerID, AgencyID)
VALUES
(
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'lerato.seller@landmine.co.za'
        )
    ),
    (
        SELECT AgencyID
        FROM Agency
        WHERE Name = 'Prime Property Group'
    )
);

INSERT INTO PropertyListing (
    SellerID,
    TierID,
    Title,
    Description,
    Price,
    Address,
    NumBedrooms,
    NumBathrooms,
    NumParkings,
    Status,
    AgencyID,
    IsDeleted,
    ApprovedBy,
    ApprovedAt
)
VALUES
(
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'thabo.seller@landmine.co.za'
        )
    ),
    (SELECT TierID FROM ListingTier WHERE Name = 'Premium'),
    'Sandton Luxury Apartment',
    'Modern apartment located in the heart of Sandton with excellent security, open-plan living, air conditioning, WiFi, and close access to shopping centres.',
    2850000,
    '15 Sandton Drive, Sandton, Gauteng',
    2,
    2,
    2,
    'Approved',
    (SELECT AgencyID FROM Agency WHERE Name = 'Urban Nest Realty'),
    FALSE,
    (SELECT AdminID FROM Admin WHERE UserID = (SELECT UserID FROM User WHERE Email = 'admin@landmine.co.za')),
    NOW()
);

INSERT INTO PropertyListing (
    SellerID,
    TierID,
    Title,
    Description,
    Price,
    Address,
    NumBedrooms,
    NumBathrooms,
    NumParkings,
    Status,
    AgencyID,
    IsDeleted,
    ApprovedBy,
    ApprovedAt
)
VALUES
(
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'lerato.seller@landmine.co.za'
        )
    ),
    (SELECT TierID FROM ListingTier WHERE Name = 'Premium'),
    'Waterfall Family Home',
    'Spacious family home in Waterfall with a private garden, swimming pool, backup power, water tank, garage, and premium finishes throughout.',
    3950000,
    '42 Waterfall Crescent, Midrand, Gauteng',
    4,
    3,
    2,
    'Approved',
    (SELECT AgencyID FROM Agency WHERE Name = 'Prime Property Group'),
    FALSE,
    (SELECT AdminID FROM Admin WHERE UserID = (SELECT UserID FROM User WHERE Email = 'admin@landmine.co.za')),
    NOW()
);

INSERT INTO PropertyListing (
    SellerID,
    TierID,
    Title,
    Description,
    Price,
    Address,
    NumBedrooms,
    NumBathrooms,
    NumParkings,
    Status,
    AgencyID,
    IsDeleted,
    ApprovedBy,
    ApprovedAt
)
VALUES
(
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'sipho.seller@landmine.co.za'
        )
    ),
    (SELECT TierID FROM ListingTier WHERE Name = 'Standard'),
    'Pretoria Townhouse',
    'Beautiful townhouse in a quiet gated community with parking, security, pet-friendly rules, and easy access to schools and main roads.',
    1750000,
    '8 Jacaranda Street, Pretoria, Gauteng',
    3,
    2,
    1,
    'Approved',
    NULL,
    FALSE,
    (SELECT AdminID FROM Admin WHERE UserID = (SELECT UserID FROM User WHERE Email = 'admin@landmine.co.za')),
    NOW()
);

INSERT INTO PropertyListing (
    SellerID,
    TierID,
    Title,
    Description,
    Price,
    Address,
    NumBedrooms,
    NumBathrooms,
    NumParkings,
    Status,
    AgencyID,
    IsDeleted,
    ApprovedBy,
    ApprovedAt
)
VALUES
(
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'thabo.seller@landmine.co.za'
        )
    ),
    (SELECT TierID FROM ListingTier WHERE Name = 'Premium'),
    'Cape Town Coastal Apartment',
    'Luxury coastal apartment with modern finishes, balcony, elevator access, air conditioning, furnishing, and walking distance to restaurants.',
    6200000,
    '21 Beach Road, Cape Town, Western Cape',
    3,
    3,
    2,
    'Approved',
    (SELECT AgencyID FROM Agency WHERE Name = 'Urban Nest Realty'),
    FALSE,
    (SELECT AdminID FROM Admin WHERE UserID = (SELECT UserID FROM User WHERE Email = 'admin@landmine.co.za')),
    NOW()
);

INSERT INTO PropertyListing (
    SellerID,
    TierID,
    Title,
    Description,
    Price,
    Address,
    NumBedrooms,
    NumBathrooms,
    NumParkings,
    Status,
    AgencyID,
    IsDeleted,
    ApprovedBy,
    ApprovedAt
)
VALUES
(
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'lerato.seller@landmine.co.za'
        )
    ),
    (SELECT TierID FROM ListingTier WHERE Name = 'Standard'),
    'Randburg Family House',
    'Well-maintained family home with a large garden, swimming pool, fireplace, pet-friendly space, and excellent entertainment areas.',
    2400000,
    '11 Oak Avenue, Randburg, Gauteng',
    3,
    2,
    2,
    'Approved',
    (SELECT AgencyID FROM Agency WHERE Name = 'Prime Property Group'),
    FALSE,
    (SELECT AdminID FROM Admin WHERE UserID = (SELECT UserID FROM User WHERE Email = 'admin@landmine.co.za')),
    NOW()
);

INSERT INTO PropertyListing (
    SellerID,
    TierID,
    Title,
    Description,
    Price,
    Address,
    NumBedrooms,
    NumBathrooms,
    NumParkings,
    Status,
    AgencyID,
    IsDeleted
)
VALUES
(
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'sipho.seller@landmine.co.za'
        )
    ),
    (SELECT TierID FROM ListingTier WHERE Name = 'Basic'),
    'Centurion Starter Apartment',
    'Affordable starter apartment ideal for first-time buyers or investors, with parking, security, CCTV, and WiFi-ready connectivity.',
    980000,
    '5 Willow Estate, Centurion, Gauteng',
    1,
    1,
    1,
    'Pending',
    NULL,
    FALSE
);

INSERT INTO Media (ListingID, Url, MediaType, IsPrimary, DisplayOrder)
VALUES
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment'),
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2',
    'Image',
    TRUE,
    1
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment'),
    'https://images.unsplash.com/photo-1560185127-6ed189bf02f4',
    'Image',
    FALSE,
    2
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'),
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6',
    'Image',
    TRUE,
    1
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'),
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c',
    'Image',
    FALSE,
    2
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Pretoria Townhouse'),
    'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6',
    'Image',
    TRUE,
    1
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'),
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
    'Image',
    TRUE,
    1
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'),
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
    'Image',
    FALSE,
    2
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Randburg Family House'),
    'https://images.unsplash.com/photo-1570129477492-45c003edd2be',
    'Image',
    TRUE,
    1
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Centurion Starter Apartment'),
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267',
    'Image',
    TRUE,
    1
);

INSERT IGNORE INTO PropertyAmenity (ListingID, AmenityID)
VALUES
-- Sandton Luxury Apartment
((SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'WiFi')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Air Conditioning')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Security')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Balcony')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'CCTV')),

-- Waterfall Family Home
((SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'), (SELECT AmenityID FROM Amenity WHERE Name = 'Swimming Pool')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'), (SELECT AmenityID FROM Amenity WHERE Name = 'Garden')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'), (SELECT AmenityID FROM Amenity WHERE Name = 'Garage')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'), (SELECT AmenityID FROM Amenity WHERE Name = 'Solar Panels')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'), (SELECT AmenityID FROM Amenity WHERE Name = 'Backup Power')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'), (SELECT AmenityID FROM Amenity WHERE Name = 'Water Tank')),

-- Pretoria Townhouse
((SELECT ListingID FROM PropertyListing WHERE Title = 'Pretoria Townhouse'), (SELECT AmenityID FROM Amenity WHERE Name = 'Parking')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Pretoria Townhouse'), (SELECT AmenityID FROM Amenity WHERE Name = 'Security')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Pretoria Townhouse'), (SELECT AmenityID FROM Amenity WHERE Name = 'Pet Friendly')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Pretoria Townhouse'), (SELECT AmenityID FROM Amenity WHERE Name = 'Gated Community')),

-- Cape Town Coastal Apartment
((SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'WiFi')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Air Conditioning')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Balcony')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Elevator')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Furnished')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Security')),

-- Randburg Family House
((SELECT ListingID FROM PropertyListing WHERE Title = 'Randburg Family House'), (SELECT AmenityID FROM Amenity WHERE Name = 'Swimming Pool')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Randburg Family House'), (SELECT AmenityID FROM Amenity WHERE Name = 'Garden')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Randburg Family House'), (SELECT AmenityID FROM Amenity WHERE Name = 'Garage')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Randburg Family House'), (SELECT AmenityID FROM Amenity WHERE Name = 'Fireplace')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Randburg Family House'), (SELECT AmenityID FROM Amenity WHERE Name = 'Pet Friendly')),

-- Centurion Starter Apartment
((SELECT ListingID FROM PropertyListing WHERE Title = 'Centurion Starter Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'WiFi')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Centurion Starter Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Parking')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Centurion Starter Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'Security')),
((SELECT ListingID FROM PropertyListing WHERE Title = 'Centurion Starter Apartment'), (SELECT AmenityID FROM Amenity WHERE Name = 'CCTV'));

INSERT INTO Payment (ListingID, SellerID, Amount, PaymentStatus)
VALUES
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment'),
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'thabo.seller@landmine.co.za'
        )
    ),
    2000,
    'Paid'
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home'),
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'lerato.seller@landmine.co.za'
        )
    ),
    2000,
    'Paid'
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Pretoria Townhouse'),
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'sipho.seller@landmine.co.za'
        )
    ),
    1200,
    'Paid'
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'),
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'thabo.seller@landmine.co.za'
        )
    ),
    2000,
    'Paid'
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Randburg Family House'),
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'lerato.seller@landmine.co.za'
        )
    ),
    1200,
    'Pending'
),
(
    (SELECT ListingID FROM PropertyListing WHERE Title = 'Centurion Starter Apartment'),
    (
        SELECT SellerID
        FROM Seller
        WHERE UserID = (
            SELECT UserID FROM User WHERE Email = 'sipho.seller@landmine.co.za'
        )
    ),
    800,
    'Pending'
);

INSERT IGNORE INTO SavedProperty (BuyerID, ListingID)
VALUES
(3, (SELECT ListingID FROM PropertyListing WHERE Title = 'Sandton Luxury Apartment')),
(3, (SELECT ListingID FROM PropertyListing WHERE Title = 'Waterfall Family Home')),
(3, (SELECT ListingID FROM PropertyListing WHERE Title = 'Cape Town Coastal Apartment'));

COMMIT;

<!-- Add a property type column to the PropertyListing table -->
ALTER TABLE PropertyListing
ADD COLUMN PropertyType ENUM(
    'House',
    'Apartment',
    'Townhouse',
    'Vacant Land',
    'Commercial'
) NOT NULL DEFAULT 'House'
AFTER Address;

<!-- Disable safe update temporarily-->
SET SQL_SAFE_UPDATES = 0;

<!-- Update the property type for each row-->
UPDATE PropertyListing
SET PropertyType = 'Apartment'
WHERE ListingID IN (
    SELECT ListingID
    FROM (
        SELECT ListingID
        FROM PropertyListing
        WHERE Title IN (
            'Sandton Luxury Apartment',
            'Cape Town Coastal Apartment',
            'Centurion Starter Apartment'
        )
    ) AS apartment_ids
);

UPDATE PropertyListing
SET PropertyType = 'House'
WHERE ListingID IN (
    SELECT ListingID
    FROM (
        SELECT ListingID
        FROM PropertyListing
        WHERE Title IN (
            'Waterfall Family Home',
            'Randburg Family House'
        )
    ) AS house_ids
);

UPDATE PropertyListing
SET PropertyType = 'Townhouse'
WHERE ListingID IN (
    SELECT ListingID
    FROM (
        SELECT ListingID
        FROM PropertyListing
        WHERE Title = 'Pretoria Townhouse'
    ) AS townhouse_ids
);

<!-- Re-enable safe updates -->
SET SQL_SAFE_UPDATES = 1;

<!-- Create an index on the property type since it will be used to filter listings -->
CREATE INDEX idx_listing_property_type
ON PropertyListing(PropertyType);

<!-- Add latitude and longitude columns to allow Google Maps API integration -->

ALTER TABLE PropertyListing
ADD COLUMN Latitude DECIMAL(10, 7) NULL AFTER Address,
ADD COLUMN Longitude DECIMAL(10, 7) NULL AFTER Latitude;

<!-- Uodate current database rows to include values for latitude and longitude -->
SET SQL_SAFE_UPDATES = 0;

UPDATE PropertyListing
SET Latitude = -26.1076,
    Longitude = 28.0567
WHERE Title = 'Sandton Luxury Apartment';

UPDATE PropertyListing
SET Latitude = -26.0209,
    Longitude = 28.1113
WHERE Title = 'Waterfall Family Home';

UPDATE PropertyListing
SET Latitude = -25.7461,
    Longitude = 28.1881
WHERE Title = 'Pretoria Townhouse';

UPDATE PropertyListing
SET Latitude = -33.9249,
    Longitude = 18.4241
WHERE Title = 'Cape Town Coastal Apartment';

UPDATE PropertyListing
SET Latitude = -26.0936,
    Longitude = 27.9787
WHERE Title = 'Randburg Family House';

UPDATE PropertyListing
SET Latitude = -25.8601,
    Longitude = 28.1894
WHERE Title = 'Centurion Starter Apartment';

SET SQL_SAFE_UPDATES = 1;

<!-- Insert more agencies into the database -->
INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Urban Nest Realty',
       'Modern real estate agency specialising in city apartments and premium residential properties.',
       '011 456 7890'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Urban Nest Realty'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Prime Property Group',
       'Residential property agency focused on family homes and estates.',
       '012 345 6789'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Prime Property Group'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Golden Key Estates',
       'Agency specialising in luxury homes and investment properties.',
       '021 789 4561'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Golden Key Estates'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'MetroHome Realty',
       'Agency assisting sellers with marketing apartments, townhouses, and family homes.',
       '010 223 9087'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'MetroHome Realty'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Summit Realty Partners',
       'Professional real estate agency offering seller support and listing management services.',
       '011 674 1190'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Summit Realty Partners'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'OakBridge Properties',
       'Agency representing residential sellers across suburbs and developing property markets.',
       '012 882 4401'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'OakBridge Properties'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Horizon Property Group',
       'Property group handling residential, commercial, and vacant land listings.',
       '021 557 3008'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Horizon Property Group'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Legacy Homes Agency',
       'Residential agency focused on family homes, townhouses, and starter apartments.',
       '011 905 7411'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Legacy Homes Agency'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'BlueGate Estates',
       'Agency focused on secure estate living, gated communities, and premium family homes.',
       '010 778 4402'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'BlueGate Estates'
);

INSERT INTO Agency (Name, Description, ContactInfo)
SELECT 'Capital City Properties',
       'Agency handling listings in Pretoria, Centurion, Midrand, and surrounding areas.',
       '012 330 7654'
WHERE NOT EXISTS (
    SELECT 1 FROM Agency WHERE Name = 'Capital City Properties'
);

<!-- Increased the number of characters that the Title column can store -->
ALTER TABLE PropertyListing
MODIFY COLUMN Title VARCHAR(100) NOT NULL;

<!-- Added an Inquiry table to facilitate communication between buyers and sellers -->
CREATE TABLE Inquiry (
    InquiryID INT AUTO_INCREMENT PRIMARY KEY,
    ListingID INT NOT NULL,
    BuyerID INT NOT NULL,
    SellerID INT NOT NULL,
    Message TEXT NOT NULL,
    Status ENUM('New', 'Read', 'Responded', 'Closed') NOT NULL DEFAULT 'New',
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_inquiry_listing
        FOREIGN KEY (ListingID)
        REFERENCES PropertyListing(ListingID)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_inquiry_buyer
        FOREIGN KEY (BuyerID)
        REFERENCES Buyer(BuyerID)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_inquiry_seller
        FOREIGN KEY (SellerID)
        REFERENCES Seller(SellerID)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

<!-- Added columns to track listing resubmission -->
SET SQL_SAFE_UPDATES = 0;

ALTER TABLE PropertyListing
ADD COLUMN ResubmissionCount INT NOT NULL DEFAULT 0 AFTER RejectionReason,
ADD COLUMN LastSubmittedAt DATETIME NULL AFTER ResubmissionCount,
ADD COLUMN LastRejectedReason TEXT NULL AFTER LastSubmittedAt;

UPDATE PropertyListing
SET LastSubmittedAt = CreatedDate
WHERE LastSubmittedAt IS NULL;

SET SQL_SAFE_UPDATES = 1;

<!-- Insert 'not paid' payment value for all listings without a payment status -->
INSERT INTO Payment
(
    ListingID,
    SellerID,
    Amount,
    PaymentStatus
)
SELECT
    pl.ListingID,
    pl.SellerID,
    lt.Price,
    'Not Paid'
FROM PropertyListing pl
INNER JOIN ListingTier lt
    ON pl.TierID = lt.TierID
LEFT JOIN Payment p
    ON pl.ListingID = p.ListingID
WHERE p.PaymentID IS NULL
AND pl.IsDeleted = FALSE;

<!-- Update the payment status of these to paid so that they are visible on the website (test data) -->
UPDATE Payment
SET PaymentStatus = 'Paid',
    PaymentDate = NOW()
WHERE ListingID IN (1, 2, 3, 4, 5, 6);