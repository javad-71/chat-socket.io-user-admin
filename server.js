const express = require('express')
const path = require('path')
const app = express()
const bodyParser = require('body-parser');
const connectDB=require('./config_db/db')
const setupSocket=require('./socket-server')
const mongoose = require('mongoose');
const IndexRouter=require('./routes/Index')
const adminRouter=require('./routes/admin')

const PORT = 5000

const server = app.listen(PORT, () => {
    connectDB()
   .then(() => {
        console.log('Connected to MongoDB');
    }).catch((error) => {
        console.error('Error connecting to MongoDB:', error);
    });
    console.log(`chat server on port : ${PORT} `)
})

const io = require('socket.io')(server)
setupSocket(io)

app.use(express.static(path.join(__dirname, 'public')))
app.use(bodyParser.urlencoded({ extended: true }));


app.use('/user',IndexRouter)
app.use('/admin',adminRouter)



