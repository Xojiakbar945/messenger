import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        firstname: {
            type: String,
            required: true,
            minlenght: 3
        },
        lastname: {
            type: String,
            required: true,
            minlenght: 3
        },
        email: {
            type: String,
            required: true,
            minlenght: 10
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: Number,
            default: 100,
            enum: [100, 200, 300] 
        },
        profilePicture: {
            type: String,
            default: "",
        },

    },
    {
        timestamps: true
    }
);

export default mongoose.model("User", userSchema);