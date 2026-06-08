import User from '../model/userModel.js';
import bcrypt from 'bcrypt';
import JWT from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY;

const authCtrl = {
    signup: async (req, res) => {
        try {
            const { firstname, lastname, email } = req.body;
            if (!firstname || !lastname || !email || !req.body.password) {
                return res.status(401).json({ message: 'Please fill in all fields' });
            }

            const oldUser = await User.findOne({ email });
            if (oldUser) {
                return res.status(400).json({ message: 'This email already exists' });
            }
            const hashedPassword = await bcrypt.hash(req.body.password, 10);

            req.body.password = hashedPassword;

            

            const user = await User.create(req.body);
            let { password, ...userData } = user._doc
            const token = JWT.sign(userData, JWT_SECRET_KEY, { expiresIn: '8h' });
            res.status(201).json({ message: 'sign up successfully', user: userData, token });
        } catch (error) {
            console.log(error);
            res.status(503).json({ message: error.message });
        }
    },
    login: async (req, res) => {
        try {
            const { email } = req.body;
            if (!email || !req.body.password) {
                return res.status(401).json({ message: 'Please fill in all fields' });
            }

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(404).json({ message: 'login or password is wrong' });
            }

            const verifyPassword = await bcrypt.compare(req.body.password, user.password);
            if (!verifyPassword) {
                return res.status(404).json({ message: 'login or password is wrong' });
            }
            let { password, ...userData } = user._doc
            const token = JWT.sign(userData, JWT_SECRET_KEY, { expiresIn: '8h' });
            res.status(200).json({ message: 'login successfully', user: userData, token });
        } catch (error) {
            res.status(503).json({ message: error.message });

            console.log(error);
        }
    }
}

export default authCtrl;