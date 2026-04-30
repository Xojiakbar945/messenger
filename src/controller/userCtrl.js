import User from '../model/userModel.js';
import Message from '../model/messageModel.js';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcrypt';
import { v4 } from 'uuid';


const userCtrl = {
    getAll: async (req, res) => {
        try {
            const users = await User.find().select('-password');
            res.status(200).json({ message: 'All users', users });
        } catch (error) {
            res.status(503).json({ message: error.message });
            console.log(error);
        }
    },
    getOneUser: async (req, res) => {
        try {
            const { id } = req.params;
            const user = await User.findById(id).select('-password')
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            res.status(200).json({ message: 'User found', user });
        } catch (error) {
            res.status(503).json({ message: error.message });

            console.log(error);
        }
    },
    deleteUser: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(id, req.user._id);

            if (id == req.user._id || req.userIsAdmin) {

                const user = await User.findByIdAndDelete(id)
                if (!user) {
                    return res.status(404).json({ message: 'User not found' });
                }

                 if (user.profilePicture != "") {
                    fs.unlink(path.join('src', 'public', user.profilePicture), err => {
                        if (err) {
                            console.log(err)
                            throw err
                        }
                    })
                }


                await Message.deleteMany({ senderId: id })
                res.status(200).json({ message: 'User deleted', user });
            } else {
                res.status(401).json({ message: 'Not allowed' });
            }

        } catch (error) {
            res.status(503).json({ message: error.message });

            console.log(error);
        }
    },
    UpdateUser: async (req, res) => {
        try {
            const { id } = req.params;
            const { password } = req.body;
            if (id == req.user._id || req.userIsAdmin) {

                const user = await User.findById(id)
                if (!user) {
                    return res.status(404).json({ message: 'User not found' });
                }
                if (password != undefined && password !== "") {
                    const hashedPassword = await bcrypt.hash(password, 10);
                    req.body.password = hashedPassword
                } else {
                    delete req.body.password
                }

                if (req.files) {
                    const { profilePicture } = req.files
                    const format = path.extname(profilePicture.name)
                    console.log(format)
                    if (format !== ".png" && format !== ".jpg") {
                        return res.status(403).send({ message: "file format is wrong" })
                    }

                    const nameImg = v4() + format;
                    profilePicture.mv(path.join("src", "public", nameImg), (err) => {
                        if (err) {
                            throw err
                        }
                    })
                    req.body.profilePicture = nameImg;


                    const oldProfilePicture = user.profilePicture
                    if (oldProfilePicture != "") {
                        fs.unlink(path.join('../', 'public', oldProfilePicture), err => {
                            if (err) {
                                console.log(err)
                                throw err
                            }
                        })
                    }
                }

               

                const updatedUser = await User.findByIdAndUpdate(id, req.body, { new: true }).select('-password');
                res.status(200).json({ message: 'User updated', user: updatedUser });
            } else {
                res.status(401).json({ message: 'Not allowed' });
            }

        } catch (error) {
            res.status(503).json({ message: error.message });

            console.log(error);
        }
    }
}

export default userCtrl;