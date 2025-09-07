 const socket = io();
        let username = '';

        // Set username and enable message input
        document.getElementById('set-username').addEventListener('click', () => {
            const input = document.getElementById('username').value.trim();
            if (input) {
                username = input;
                document.getElementById('username').disabled = true;
                document.getElementById('set-username').disabled = true;
                document.getElementById('message').disabled = false;
                document.getElementById('send').disabled = false;
                socket.emit('join', { name: username }); // ارسال نام کاربر به سرور
            } else {
                alert('Please enter your name!');
            }
        });

        // Send message
        document.getElementById('send').addEventListener('click', () => {
            const message = document.getElementById('message').value.trim();
            if (message) {
                const chatContainer = document.getElementById('chat-container');
                const messageElement = document.createElement('p');
                messageElement.textContent = `You (${username}): ${message}`;
                chatContainer.appendChild(messageElement);
                socket.emit('private-message', {  message }); // ارسال پیام خصوصی
                document.getElementById('message').value = ''; // Clear input field
            } else {
                alert('Please type a message!');
            }
        });

        // Receive message
        socket.on('private-message', (data) => {
            const chatContainer = document.getElementById('chat-container');
            const messageElement = document.createElement('p');
            messageElement.textContent = `${data.from}: ${data.message}`;
            chatContainer.appendChild(messageElement);
        });