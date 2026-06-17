import User from '../models/User.js';
import UserRepository from '../repositories/userRepository.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = "your_secret_key";

export default class UserController {

    static async registerUser(req, res) {
        try {
            //get fields from the request body
            const { FirstName, Surname, Email, Password, PhoneNumber, UserType } = req.body;

            //checks if a user with the same email already exists
            const userExists = await UserRepository.findUserByEmail(Email);
            if (userExists) {
                return res.status(400).json({ message: "An account with this email address already exists." });
            }

            //hashes the password
            const passHash = await bcrypt.hash(Password, 10);

            //create a new user object
            const user = new User({
                FirstName,
                Surname,
                Email,
                PasswordHash: passHash,
                PhoneNumber,
                UserType
            });

            //save to the database
            const userId = await UserRepository.registerUser(user);

            res.status(201).json({ userId, message: "User registered successfully." });
        } catch (err) {
            //error message if internal server error occurs
            res.status(500).json({ error: err.message });
        }
    }

    static async login(req, res) {
        try {
            const { Email, Password } = req.body;

            //check if the email exists
            const user = await UserRepository.findUserByEmail(Email);

            if (!user) {
                return res.status(404).json({
                    message: "User not found."
                });
            }

            //check if password is correct
            const match = await bcrypt.compare(Password, user.PasswordHash);

            if (!match) {
                return res.status(401).json({
                    message: "Incorrect password."
                });
            }

            const roleId = await UserRepository.getRoleSpecificId(
                user.UserID,
                user.UserType
            );

            //assign session token to the user
            const token = jwt.sign(
                {
                    userId: user.UserID,
                    role: user.UserType,
                    roleId
                },
                JWT_SECRET,
                {
                    expiresIn: "1h"
                }
            );

            res.json({
                message: "User logged in successfully.",
                token,
                user: {
                    UserID: user.UserID,
                    RoleID: roleId,

                    BuyerID: user.UserType === "Buyer" ? roleId : null,
                    SellerID: user.UserType === "Seller" ? roleId : null,
                    AdminID: user.UserType === "Admin" ? roleId : null,

                    FirstName: user.FirstName,
                    Surname: user.Surname,
                    Email: user.Email,
                    PhoneNumber: user.PhoneNumber,
                    UserType: user.UserType
                }
            });
        } catch (err) {
            res.status(500).json({
                error: err.message
            });
        }
    }

    static async updateUserInfo(req, res) {
        try {
            //updates general user information using information passed in request body
            const userId = req.params.id;
            const updates = { ...req.body };

            await UserRepository.updateUserInfo(userId, updates);

            res.json({ message: "User info successfully updated." });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async updatePassword(req, res) {
        //updates user password to a new password
        try {
            const userId = req.params.id;
            const { currentPassword, newPassword } = req.body;

            const user = await UserRepository.findUserById(userId);

            //checks that the current password matches to allow user to set new one
            const match = await bcrypt.compare(currentPassword, user.PasswordHash);
            if (!match) {
                return res.status(401).json({ message: "Incorrect current password" });
            }

            //hashes the new password
            const hash = await bcrypt.hash(newPassword, 10);

            await UserRepository.updateUserInfo(userId, { PasswordHash: hash });

            res.json({ message: "Password successfully updated." });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async deleteUser(req, res) {
        try {
            //removes the user with the matching ID
            await UserRepository.deleteUser(req.params.id);
            res.json({ message: "User successfully deleted." });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
}