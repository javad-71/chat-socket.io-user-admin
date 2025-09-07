const Message = require('./model/message'); // اضافه کردن مدل پیام

let socketConnected = new Map() // Map to store socket.id and user name
let adminSocketId = null;
function setupSocket(io) {
io.on('connection', (socket) => {
    console.log(`socket connected : ${socket.id}`);

    // دریافت نام کاربر از کلاینت
   socket.on('join', ({ name }) => {
    console.log(`User ${name} connected with socket ID: ${socket.id}`);
        const userName = name || `User-${socket.id.slice(0, 5)}`;
        socketConnected.set(socket.id, { id: socket.id, name: userName, isAdmin: false });
        io.emit('update-users', Array.from(socketConnected.values()));
    });
      socket.on('join-admin', () => {
        adminSocketId = socket.id;
        socketConnected.set(socket.id, { id: socket.id, name: 'admin', isAdmin: true });
        socket.join('admin-room');
        io.emit('update-users', Array.from(socketConnected.values()));
    });

    // بازیابی پیام‌های قبلی بین کاربران
   socket.on('load-messages', async ({ to }) => {
    try {
        const messages = await Message.find({
            $or: [
                { senderId: socket.id, receiverId: to },
                { senderId: to, receiverId: socket.id }
            ]
        }).sort({ createdAt: 1 });
        socket.emit('previous-messages', messages);
    } catch (error) {
        console.error('Error loading messages:', error);
    }
});

  socket.on('private-message', async (data) => {
        let sender = socketConnected.get(socket.id);
        let receiverId;
        let isFromAdmin = sender && sender.isAdmin;

        // اگر ادمین پیام می‌دهد
        if (isFromAdmin) {
            receiverId = data.to;
        } else {
            receiverId = adminSocketId;
        }

        // ذخیره پیام
        const newMessage = new Message({
            senderId: socket.id,
            receiverId: receiverId,
            username: sender.name,
            text: data.message
        });

        try {
            await newMessage.save();

            // ارسال پیام به مقصد
            if (isFromAdmin) {
                io.to(receiverId).emit('private-message', { from: 'admin', message: data.message });
            } else {
                io.to(adminSocketId).emit('private-message', { from: socket.id, name: sender.name, message: data.message });
                io.to(adminSocketId).emit('new-message-notification', { from: socket.id, name: sender.name });
            }
        } catch (error) {
            console.error('Error saving message:', error);
        }
    });

     socket.on('disconnect', () => {
        socketConnected.delete(socket.id);
        if (adminSocketId === socket.id) adminSocketId = null;
        io.emit('update-users', Array.from(socketConnected.values()));
    });

   
});
}

module.exports = setupSocket;