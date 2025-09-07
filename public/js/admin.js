const socket = io();
const clientsTotal = document.getElementById('clients-total');
const onlineUsersContainer = document.getElementById('online-users');
const messageContainer = document.getElementById('message-container');
const nameInput = document.getElementById('name-input');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');

let selectedUserId = null; // انتخاب کاربر برای چت خصوصی
let admin = true;
socket.emit('join-admin');

// ارسال پیام توسط ادمین
messageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!selectedUserId) {
        alert('Please select a user to chat with.');
        return;
    }
    const message = messageInput.value;
    if (message === '') return;
    socket.emit('private-message', { to: selectedUserId, message });
    addMessageToUI(true, { name: 'admin', message });
    messageInput.value = '';
});

// به‌روزرسانی لیست کاربران آنلاین
socket.on('update-users', (users) => {
    onlineUsersContainer.innerHTML = ''; // پاک کردن لیست قبلی
    users.forEach((user) => {
        const userElement = document.createElement('li');
        userElement.textContent = user.name; // نمایش نام کاربر
        userElement.dataset.id = user.id;

        if (user.isAdmin) {
            userElement.classList.add('disabled');
            userElement.textContent += ' (Admin)';
        } else {
           userElement.addEventListener('click', () => {
    selectedUserId = user.id;
    messageContainer.innerHTML = '';
    addMessageToUI(true, { name: 'System', message: `You are now chatting with ${user.name}` });
    userElement.classList.remove('new-message');
    socket.emit('load-messages', { to: selectedUserId });
});
        }

        onlineUsersContainer.appendChild(userElement);
    });
});

// نمایش اعلان پیام جدید
socket.on('new-message-notification', (data) => {
    const userElement = document.querySelector(`li[data-id="${data.from}"]`);
    if (userElement) {
        userElement.classList.add('new-message'); // اضافه کردن کلاس برای نمایش رنگ قرمز
    }
});

// دریافت پیام خصوصی
socket.on('private-message', (data) => {
    console.log('Received private message:', data);
    // data.from = socket.id یوزر
    // data.name = نام یوزر
    // اگر کاربر انتخاب نشده یا کاربر انتخاب‌شده با فرستنده پیام مطابقت ندارد
    if (!selectedUserId || selectedUserId !== data.from) {
        const userElement = document.querySelector(`li[data-id="${data.from}"]`);
        if (userElement) {
            userElement.classList.add('new-message');
        }
        return;
    }

    // اگر کاربر انتخاب‌شده با فرستنده پیام مطابقت دارد
    addMessageToUI(false, { name: data.name, message: data.message });
});

// دریافت پیام‌های قبلی از سرور
socket.on('previous-messages', (messages) => {
    messages.forEach((message) => {
        addMessageToUI(message.senderId === socket.id, {
            name: message.username,
            message: message.text,
            dateTime: message.createdAt,
        });
    });
});

// افزودن پیام به رابط کاربری
function addMessageToUI(isOwnMessage, data) {
    clearFeedback();
    const element = `
        <li class="${isOwnMessage ? 'message-right' : 'message-left'}">
            <p class="message">
               ${data.message}
            </p>
            <span>${data.name} . ${moment(data.dateTime).fromNow()}</span>
        </li>
    `;
    messageContainer.innerHTML += element;
    messageInput.value = '';
    scrollToBottom();
}

function scrollToBottom() {
    messageContainer.scrollTo(0, messageContainer.scrollHeight);
}

function clearFeedback() {
    document.querySelectorAll('li.message-feedback').forEach((element) => {
        element.parentNode.removeChild(element);
    });
}