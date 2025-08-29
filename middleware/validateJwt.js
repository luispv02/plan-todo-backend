const jwt = require('jsonwebtoken');

const validateJwt = (req, res, next) => {
    const authHeader = req.headers.authorization

    if(!authHeader){
        return res.status(401).json({
            ok: false,
            msg: 'El token es obligatorio'
        })
    }

    const token = authHeader.split(" ")[1];
    try {
        const { uid, name } = jwt.verify(token, process.env.SECRET_JWT);

        req.uid = uid;
        req.name = name;

        next()

    } catch (error) {
        return res.status(401).json({ 
            ok: false, 
            msg: "Token inválido" 
        });
    }
}

module.exports = {
    validateJwt
}