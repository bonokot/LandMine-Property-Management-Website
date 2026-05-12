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