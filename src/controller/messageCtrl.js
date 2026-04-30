import Chat from '../model/chatModel.js';
import Message from '../model/messageModel.js';
import { v4 } from 'uuid';

import fs from 'fs';
import path from 'path';


const messageCtrl = {
    createMessage: async (req, res) => {
        try {
            const { chatId, senderId, text } = req.body;
            if (!chatId || !senderId || !text) {
                return res.status(400).json({ message: 'Please fill all fields' });
            }

            if (req.files) {
                const { image } = req.files;
                const format = path.extname(image.name);

                if (format !== '.png' && format !== '.jpg') {
                    return res.status(400).json({ message: 'file format is wrong' });
                }

                const nameImg = v4() + format;
                image.mv(path.join('src', 'public', nameImg), err => {
                    if (err) throw err
                });
                req.body.file = nameImg;
            }
            const newMessage = await Message.create(req.body);
            res.status(201).json({ message: 'Message created', message: newMessage });
        } catch (error) {
            res.status(503).json({ message: error.message });
            console.log(error);
        }
    },
    getMessages: async (req, res) => {
        try {
            const { id } = req.params;
            const messages = await Message.find({ chatId: id });
            res.status(200).json({ message: 'Messages found', messages });
        } catch (error) {
            res.status(503).json({ message: error.message });

            console.log(error);
        }
    },
    deleteMessage: async (req, res) => {
        try {
            const { id } = req.params;
            const message = await Message.findByIdAndDelete(id);
            if (!message) {
                return res.status(404).json({ message: 'Message not found' });
            }

            if (message.file != "") {
                fs.unlink(path.join('src', 'public', message.file), err => {
                    if (err) {
                        console.log(err)
                        throw err
                    }
                })
            }
            res.status(200).json({ message: 'Message deleted', message });

        } catch (error) {
            res.status(503).json({ message: error.message });

            console.log(error);
        }
    },
    UpdateMessage: async (req, res) => {
        try {
            const { id } = req.params;

            const message = await Message.findById(id)
            if (!message) {
                return res.status(404).json({ message: 'Message not found' });
            }



            if (req.files) {
                const { image } = req.files
                const format = path.extname(image.name)
                if (format !== ".png" && format !== ".jpg") {
                    return res.status(403).send({ message: "file format is wrong" })
                }

                const nameImg = v4() + format;
                image.mv(path.join("src", "public", nameImg), (err) => {
                    if (err) {
                        throw err
                    }
                })
                req.body.image = nameImg;


                const oldImage = message.file
                if (message.file != "") {
                    fs.unlink(path.join('src', 'public', message.file), err => {
                        if (err) {
                            console.log(err)
                            throw err
                        }
                    })
                }



                const updatedMessage = await Message.findByIdAndUpdate(id, req.body, { new: true })
                res.status(200).json({ message: 'Message updated', message: updatedMessage });
            } else {
                res.status(401).json({ message: 'Not allowed' });
            }

        } catch (error) {
            res.status(503).json({ message: error.message });

            console.log(error);
        }
    }
}

export default messageCtrl;