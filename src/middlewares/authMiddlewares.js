import JWT from 'jsonwebtoken';
const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY;

const authMiddlewares = (req, res, next) => {
    try {
        let token = req.headers.token
        if(!token){
            return res.status(401).json({ message: 'Token required' });
        }
        const decodedUser = JWT.verify(token, JWT_SECRET_KEY)
        console.log(decodedUser);
        
        req.user = decodedUser;


        if(decodedUser.role == 102){
            req.userIsAdmin = true;
        }
        next();
    } catch (error) {
        res.status(503).json({ message: error.message });
    }
}

export default authMiddlewares;