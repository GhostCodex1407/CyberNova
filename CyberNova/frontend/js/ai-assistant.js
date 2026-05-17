/* ai-assistant.js — floating CyberBot chat widget */
(function () {
  const fab     = document.getElementById('ai-fab');
  const win     = document.getElementById('ai-window');
  const closeBtn= document.getElementById('ai-close');
  const msgs    = document.getElementById('ai-messages');
  const input   = document.getElementById('ai-input');
  const sendBtn = document.getElementById('ai-send');
  if (!fab || !win) return;

  let history = [];
  let open = false;

  fab.addEventListener('click', () => toggle(true));
  closeBtn.addEventListener('click', () => toggle(false));
  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });

  function toggle(state) {
    open = state;
    win.classList.toggle('open', open);
    if (open && msgs.children.length === 0) addMsg('bot',
      '👋 Hi! I\'m <strong>CyberBot</strong>, CyberNova\'s AI security assistant.<br>Ask me anything about cybersecurity threats, best practices, or how we can help protect your organisation.'
    );
  }

  async function send() {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    addMsg('user', text);
    const typing = addTyping();

    try {
      const data = await window.apiFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, history })
      });
      typing.remove();
      if (data.success) {
        addMsg('bot', data.reply);
        history.push({ role: 'user', content: text });
        history.push({ role: 'assistant', content: data.reply });
        if (history.length > 12) history = history.slice(-12);
      } else {
        addMsg('bot', '⚠️ ' + (data.message || 'Something went wrong. Please try again.'));
      }
    } catch {
      typing.remove();
      addMsg('bot', '⚠️ Unable to reach CyberBot right now. Please try again shortly.');
    }
  }

  function addMsg(role, html) {
    const div = document.createElement('div');
    div.className = `ai-msg ${role}`;
    div.innerHTML = html;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  function addTyping() {
    const div = document.createElement('div');
    div.className = 'ai-msg bot ai-typing';
    div.innerHTML = '<span></span><span></span><span></span>';
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }
})();
