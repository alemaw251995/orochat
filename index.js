'use strict';

// OromoChat local demo. This is a single-device interface, not live multi-user chat.
const $ = (id) => document.getElementById(id);
const messageForm = $('messageForm');
const messageInput = $('messageInput');
const chatArea = $('chatArea');
const typingIndicator = $('typingIndicator');
const appShell = document.querySelector('.app-shell');
const toast = $('toast');
const STORAGE_KEY = 'oromochat_messages_v1';
let toastTimer;

function currentTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}
function loadMessages() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
let messages = loadMessages();
function saveMessages() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); }
  catch { showToast('Could not save messages in this browser.'); }
}
function scrollToBottom() { chatArea.scrollTop = chatArea.scrollHeight; }
function makeMessage(message, type, time, fileName) {
  const bubble = document.createElement('article');
  bubble.className = `message ${type}`;
  const text = document.createElement('p');
  text.textContent = message;
  bubble.appendChild(text);
  if (fileName) {
    const file = document.createElement('div');
    file.textContent = `📎 ${fileName}`;
    file.style.marginTop = '5px';
    bubble.appendChild(file);
  }
  const meta = document.createElement('span');
  meta.className = 'message-time';
  meta.textContent = time || currentTime();
  if (type === 'sent') {
    const status = document.createElement('span');
    status.className = 'message-status';
    status.textContent = ' ✓✓';
    meta.appendChild(status);
  }
  bubble.appendChild(meta);
  return bubble;
}
function renderMessages() {
  chatArea.querySelectorAll('.message').forEach(node => node.remove());
  messages.forEach(item => chatArea.appendChild(makeMessage(item.text, item.type, item.time, item.fileName)));
  $('lastPreview').textContent = messages.length ? messages[messages.length - 1].text : 'Welcome! Start chatting here.';
  scrollToBottom();
}
function addMessage(text, type = 'sent', fileName = '') {
  const item = { text, type, time: currentTime(), fileName };
  messages.push(item);
  saveMessages();
  chatArea.appendChild(makeMessage(item.text, item.type, item.time, item.fileName));
  $('lastPreview').textContent = text || `📎 ${fileName}`;
  scrollToBottom();
}
messageForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  addMessage(text, 'sent');
  messageInput.value = '';
  messageInput.focus();
  // Demo reply only; remove this section when connecting Firebase/backend.
  typingIndicator.classList.remove('hidden');
  setTimeout(() => {
    typingIndicator.classList.add('hidden');
    addMessage('Thanks for your message! This is local a Alemaw and Dave.', 'received');
  }, 1100);
});

// Search the chat list (one demo conversation) and messages.
$('searchInput').addEventListener('input', (event) => {
  const query = event.target.value.toLowerCase();
  $('chatList').querySelectorAll('.chat-list-item').forEach(item => {
    item.style.display = item.textContent.toLowerCase().includes(query) ? 'flex' : 'none';
  });
});
$('searchToggle').addEventListener('click', () => {
  $('messageSearch').classList.toggle('hidden');
  if (!$('messageSearch').classList.contains('hidden')) $('messageSearchInput').focus();
});
$('closeSearch').addEventListener('click', () => $('messageSearch').classList.add('hidden'));
$('messageSearchInput').addEventListener('input', (event) => {
  const query = event.target.value.toLowerCase();
  chatArea.querySelectorAll('.message').forEach(node => {
    node.style.opacity = !query || node.textContent.toLowerCase().includes(query) ? '1' : '.25';
  });
});
$('clearButton').addEventListener('click', () => {
  if (!confirm('Clear all messages from this local demo chat?')) return;
  messages = [];
  saveMessages();
  renderMessages();
  showToast('Chat cleared');
});
$('newChatButton').addEventListener('click', () => showToast('This demo has one conversation. Add user accounts and a database for real chats.'));
function showChatOnMobile() { appShell.classList.add('chat-open'); }
function showListOnMobile() { appShell.classList.remove('chat-open'); }
$('mobileMenuButton').addEventListener('click', showListOnMobile);
$('chatList').querySelector('.chat-list-item').addEventListener('click', showChatOnMobile);

// Simple emoji panel. Tap an emoji to add it to the message field.
const emojis = ['😀','😂','😊','😍','🥰','😎','🤔','😭','👍','👏','🙏','❤️','🔥','🎉','😅','🙌','💯','🌹','👋','🤝','😁','😇','🥳','💙','✨','☀️','🍀','💬','📌','✅','❌','🤗'];
const emojiPanel = $('emojiPanel');
emojis.forEach(emoji => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = emoji;
  button.setAttribute('aria-label', `Add ${emoji}`);
  button.addEventListener('click', () => {
    const start = messageInput.selectionStart ?? messageInput.value.length;
    const end = messageInput.selectionEnd ?? messageInput.value.length;
    messageInput.value = messageInput.value.slice(0, start) + emoji + messageInput.value.slice(end);
    messageInput.focus();
    messageInput.setSelectionRange(start + emoji.length, start + emoji.length);
  });
  emojiPanel.appendChild(button);
});
$('emojiButton').addEventListener('click', () => emojiPanel.classList.toggle('hidden'));
document.addEventListener('click', (event) => {
  if (!emojiPanel.contains(event.target) && event.target !== $('emojiButton')) emojiPanel.classList.add('hidden');
});

// File picker demo: it shows the selected filename only; it does not upload files.
$('attachButton').addEventListener('click', () => $('fileInput').click());
$('fileInput').addEventListener('change', (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  $('attachPreview').textContent = `Selected: ${file.name} (demo only; not uploaded)`;
  $('attachPreview').classList.remove('hidden');
  addMessage('', 'sent', file.name);
  event.target.value = '';
});

renderMessages();
if (window.matchMedia('(max-width: 760px)').matches) showListOnMobile();
