import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Lock } from 'lucide-react';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth, loginWithGoogle } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function ChatWidget({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (val: boolean) => void }) {
  const [user, setUser] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && user.email !== 'adilk5630@gmail.com' && isOpen) {
      // Ensure chat doc exists
      const initChat = async () => {
        try {
          const chatRef = doc(db, 'chats', user.uid);
          const snap = await getDoc(chatRef);
          if (!snap.exists()) {
            await setDoc(chatRef, {
              clientId: user.uid,
              clientName: user.displayName || 'Client',
              clientEmail: user.email,
              updatedAt: serverTimestamp()
            });
          }
        } catch(e) {
          console.error("Error creating chat doc", e);
        }
      };
      initChat();

      const q = query(collection(db, 'chats', user.uid, 'messages'), orderBy('createdAt', 'asc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs: any[] = [];
        snapshot.forEach((doc) => msgs.push({ id: doc.id, ...doc.data() }));
        setMessages(msgs);
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }, (err) => {
        console.error("Error fetching messages: ", err);
      });
      return () => unsubscribe();
    }
  }, [user, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    
    const text = newMessage.trim();
    setNewMessage('');
    
    try {
      await addDoc(collection(db, 'chats', user.uid, 'messages'), {
        text,
        senderId: user.uid,
        senderRole: 'client',
        createdAt: serverTimestamp()
      });
      // Update chat thread updatedAt
      await setDoc(doc(db, 'chats', user.uid), {
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (err) {
      console.error("Error sending message", err);
    }
  };

  // Do not show widget for admin, admin handles chats from dashboard
  if (user && user.email === 'adilk5630@gmail.com') return null;

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-[var(--color-ink)] text-white p-4 shadow-lg hover:opacity-90 transition-opacity flex items-center justify-center rounded-full"
      >
        <MessageCircle size={28} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-[var(--color-bg)] border border-ink shadow-2xl flex flex-col font-sans"
            style={{ height: '500px', maxHeight: '80vh' }}
          >
            {/* Header */}
            <div className="p-4 border-b border-ink bg-[var(--color-ink)] text-white flex items-center justify-between">
              <h3 className="font-serif text-lg tracking-wider">Chat with Artisan</h3>
              <button onClick={() => setIsOpen(false)} className="hover:opacity-70 transition-opacity p-1">
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 bg-[var(--color-surface)]/50 flex flex-col gap-4">
              {!user ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
                  <Lock size={32} className="mb-4 opacity-20" />
                  <p className="text-sm opacity-60 mb-6 font-light">Please sign in to chat directly with me.</p>
                  <button onClick={loginWithGoogle} className="px-6 py-3 border border-ink text-[10px] uppercase tracking-widest font-bold hover:bg-[var(--color-ink)] hover:text-[var(--color-bg)] transition-colors w-full">
                    Sign in with Google
                  </button>
                </div>
              ) : (
                <>
                  {messages.length === 0 && (
                    <div className="flex-1 flex items-center justify-center text-center opacity-50 p-4">
                      <p className="text-xs uppercase tracking-widest font-semibold">Start a conversation</p>
                    </div>
                  )}
                  {messages.map((msg) => {
                    const isMe = msg.senderId === user.uid;
                    return (
                      <div key={msg.id} className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
                        <span className="text-[8px] uppercase tracking-widest font-bold opacity-40 mb-1 px-1">
                          {isMe ? 'You' : 'Artisan'}
                        </span>
                        <div className={`px-4 py-2 text-sm font-light ${isMe ? 'bg-[var(--color-ink)] text-[var(--color-bg)]' : 'bg-[var(--color-surface)] border border-ink'}`}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Footer */}
            {user && (
              <div className="p-4 border-t border-ink bg-[var(--color-bg)]">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent border border-ink px-3 py-2 text-sm focus:outline-none focus:bg-black/5"
                  />
                  <button type="submit" disabled={!newMessage.trim()} className="bg-[var(--color-ink)] text-white p-2 flex items-center justify-center hover:opacity-90 disabled:opacity-50">
                    <Send size={18} />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
