// Scroll Reveal Animation via IntersectionObserver
const revealElements = document.querySelectorAll('.reveal');

const revealOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const revealOnScroll = new IntersectionObserver(function(entries, observer) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
}, revealOptions);

revealElements.forEach(el => {
    revealOnScroll.observe(el);
});

// Smooth Scrolling for Nav Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if(target) {
            window.scrollTo({
                top: target.offsetTop - 52,
                behavior: 'smooth'
            });
        }
    });
});

// Form Handling & Dynamic Generation
const form = document.getElementById('future-form');
const errorMsg = document.getElementById('form-error');
const loadingState = document.getElementById('loading-state');
const resultCard = document.getElementById('result-card');
const generateBtn = document.getElementById('generate-btn');

let currentUserProfile = null;
let chatHistory = [];

form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Get values
    const name = document.getElementById('u-name').value.trim();
    const age = document.getElementById('u-age').value.trim();
    const dream = document.getElementById('u-dream').value.trim();
    const struggle = document.getElementById('u-struggle').value.trim();
    const yearGoal = document.getElementById('u-year').value.trim();
    const tone = document.getElementById('u-tone').value;

    if(!name || !age || !dream || !struggle || !yearGoal) {
        errorMsg.style.display = 'block';
        return;
    }
    
    errorMsg.style.display = 'none';
    form.style.display = 'none';
    loadingState.style.display = 'block';

    currentUserProfile = {
        name,
        age,
        goal: dream,
        struggle,
        oneYearVision: yearGoal,
        tone
    };

    try {
        const response = await fetch('/api/generate-futureme', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(currentUserProfile)
        });

        const result = await response.json();

        if (result.success) {
            displayResult(result.data);
        } else {
            throw new Error(result.message || 'Generation failed');
        }
    } catch (error) {
        console.error('API Error:', error);
        showToast('FutureMe could not respond right now. Try again.', true);
        form.style.display = 'block';
    } finally {
        loadingState.style.display = 'none';
    }
});

function displayResult(data) {
    document.getElementById('res-message').textContent = data.message;
    document.getElementById('res-identity').textContent = data.futureIdentity;
    
    const movesList = document.getElementById('res-moves');
    movesList.innerHTML = '';
    (data.nextMoves || []).forEach(move => {
        const li = document.createElement('li');
        li.textContent = move;
        movesList.appendChild(li);
    });

    document.getElementById('res-habit').textContent = data.habit;
    document.getElementById('res-warning').textContent = data.warning;
    document.getElementById('res-mantra').textContent = `"${data.mantra}"`;

    resultCard.style.display = 'block';
}

// Result Action Buttons
document.getElementById('regen-btn').addEventListener('click', () => {
    resultCard.style.display = 'none';
    document.getElementById('chat').style.display = 'none';
    form.style.display = 'block';
    form.dispatchEvent(new Event('submit'));
});

document.getElementById('copy-btn').addEventListener('click', () => {
    const textToCopy = `FutureMe Message:\n${document.getElementById('res-message').textContent}\n\nFuture Identity:\n${document.getElementById('res-identity').textContent}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
        showToast('Result copied to clipboard!');
    }).catch(err => {
        showToast('Failed to copy result', true);
    });
});

document.getElementById('start-chat-btn').addEventListener('click', () => {
    document.getElementById('chat').style.display = 'block';
    window.scrollTo({
        top: document.getElementById('chat').offsetTop - 52,
        behavior: 'smooth'
    });
});

// Chat Functionality
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const chatSendBtn = document.getElementById('chat-send-btn');

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const question = chatInput.value.trim();
    if (!question) return;

    // Add user message
    addChatMessage(question, 'user');
    chatInput.value = '';
    chatSendBtn.disabled = true;

    // Add typing indicator
    const typingId = addTypingIndicator();

    try {
        const response = await fetch('/api/chat-futureme', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userProfile: currentUserProfile,
                chatHistory,
                question
            })
        });

        const result = await response.json();
        removeTypingIndicator(typingId);

        if (result.success) {
            chatHistory.push({ role: 'user', message: question });
            chatHistory.push({ role: 'futureme', message: result.reply });
            addChatMessage(result.reply, 'ai');
        } else {
            throw new Error(result.message);
        }

    } catch (error) {
        console.error('Chat Error:', error);
        removeTypingIndicator(typingId);
        showToast('FutureMe could not respond right now. Try again.', true);
    } finally {
        chatSendBtn.disabled = false;
        chatInput.focus();
    }
});

function addChatMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `chat-bubble chat-${sender}`;
    // simple format: split by newlines for paragraphs
    div.innerHTML = text.replace(/\n/g, '<br>');
    chatMessages.appendChild(div);
    scrollToBottom();
}

function addTypingIndicator() {
    const id = 'typing-' + Date.now();
    const div = document.createElement('div');
    div.id = id;
    div.className = 'chat-bubble chat-ai typing-indicator';
    div.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;
    chatMessages.appendChild(div);
    scrollToBottom();
    return id;
}

function removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) {
        el.remove();
    }
}

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Share Button Toast Notification
const shareBtn = document.getElementById('share-btn');
const toast = document.getElementById('toast');
let toastTimeout;

shareBtn.addEventListener('click', () => {
    showToast('Your FutureMe moment is ready to share.');
});

function showToast(message, isError = false) {
    toast.textContent = message;
    if (isError) {
        toast.classList.add('error');
    } else {
        toast.classList.remove('error');
    }
    
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
