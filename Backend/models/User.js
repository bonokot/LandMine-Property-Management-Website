//model for the user table
export default class User {
    constructor({
        UserID = null,
        FirstName,
        Surname,
        Email,
        PasswordHash,
        PhoneNumber,
        UserType
    }) {
        this.UserID = UserID;
        this.FirstName = FirstName;
        this.Surname = Surname;
        this.Email = Email;
        this.PasswordHash = PasswordHash;
        this.PhoneNumber = PhoneNumber;
        this.UserType = UserType;
    }
}